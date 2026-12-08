import { randomBytes } from "node:crypto";
import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";
import { createClient } from "@supabase/supabase-js";
import { APP_ROLES } from "../src/lib/rbac";

async function main() {
  if (existsSync(".env.local")) loadEnvFile(".env.local");
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const allowTestSeed = process.env.DARUL_ILMI_SEED_TEST_USERS === "true";
  if (process.env.NODE_ENV === "production" || !allowTestSeed) {
    throw new Error("Seed akun uji hanya diizinkan secara eksplisit di development/lokal.");
  }
  if (!url || !serviceKey) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY wajib diisi.");
  }
  const hostname = new URL(url).hostname;
  if (!["localhost", "127.0.0.1", "::1"].includes(hostname)) {
    throw new Error("Seed akun uji hanya dapat dijalankan pada Supabase lokal.");
  }

  const supabase = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false }
  });
  const roles = APP_ROLES.filter((role) => role !== "guest");

  for (const role of roles) {
    const email = `test+${role}@darul-ilmi.local`;
    const password = `Dev-${randomBytes(18).toString("base64url")}!`;
    let existingUser = null;
    for (let page = 1; !existingUser; page += 1) {
      const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 100 });
      if (error) throw new Error(`Tidak dapat mencari akun ${role}: ${error.message}`);
      existingUser = data.users.find((user) => user.email === email) ?? null;
      if (existingUser || data.users.length < 100) break;
    }

    const { data, error } = existingUser
      ? await supabase.auth.admin.updateUserById(existingUser.id, {
          password,
          email_confirm: true,
          user_metadata: { full_name: `Akun Uji ${role}` }
        })
      : await supabase.auth.admin.createUser({
          email,
          password,
          email_confirm: true,
          user_metadata: { full_name: `Akun Uji ${role}` }
        });
    if (error || !data.user) throw new Error(`Tidak dapat menyiapkan akun ${role}: ${error?.message ?? "user tidak tersedia"}`);

    const { error: profileError } = await supabase
      .from("profiles")
      .update({ role, is_verified_partner: role === "partner_educator" })
      .eq("id", data.user.id);
    if (profileError) throw new Error(`Tidak dapat mengatur profil ${role}: ${profileError.message}`);
    console.log(`${email} / ${password}`);
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Seed akun uji gagal.");
  process.exitCode = 1;
});
