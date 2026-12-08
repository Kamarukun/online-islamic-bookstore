import { cookies } from "next/headers";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  DEV_ROLE_COOKIE,
  isAppRole,
  isLocalRoleSwitcherEnabled,
  type AppRole
} from "@/lib/rbac";

export async function getCurrentDashboardRole(hostname: string): Promise<AppRole> {
  if (isLocalRoleSwitcherEnabled(hostname)) {
    const roleCookie = (await cookies()).get(DEV_ROLE_COOKIE)?.value;
    if (isAppRole(roleCookie)) return roleCookie;
    return "super_admin";
  }

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return "guest";
  }

  const supabase = await createSupabaseServerClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError) throw new Error(`Tidak dapat memverifikasi sesi dashboard: ${authError.message}`);
  if (!user) return "guest";

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();
  if (profileError) throw new Error(`Tidak dapat membaca role dashboard: ${profileError.message}`);
  return isAppRole(profile?.role) ? profile.role : "guest";
}
