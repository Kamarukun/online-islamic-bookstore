import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function getCurrentVerifiedPartner(): Promise<boolean> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return false;
  }

  const supabase = await createSupabaseServerClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError) throw new Error(`Tidak dapat memverifikasi sesi: ${authError.message}`);
  if (!user) return false;

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();
  if (profileError) throw new Error(`Tidak dapat membaca role akun: ${profileError.message}`);
  if (profile?.role !== "partner_educator") return false;

  const { data: partnership, error: partnershipError } = await supabase
    .from("partnerships")
    .select("id")
    .eq("user_id", user.id)
    .eq("status", "verified")
    .maybeSingle();
  if (partnershipError) {
    throw new Error(`Tidak dapat memverifikasi status kemitraan: ${partnershipError.message}`);
  }
  return Boolean(partnership);
}
