import { cookies } from "next/headers";
import { createServerClient, type SetAllCookies } from "@supabase/ssr";
import { isAppRole, type AppRole } from "@/lib/rbac";

export type CurrentUserProfile = {
  id: string;
  role: AppRole;
  is_verified_partner: boolean;
  koin_ilmu_balance: number;
};

export function isSupabaseServerConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

export async function createSupabaseServerClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    throw new Error("Supabase belum dikonfigurasi. Isi URL dan anon key di environment server.");
  }

  const cookieStore = await cookies();
  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet: Parameters<SetAllCookies>[0]) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set({ name, value, ...options });
          });
        } catch {
          // Server Components cannot write cookies; proxy.ts refreshes their sessions.
        }
      }
    }
  });
}

export async function getCurrentUserAndProfile(): Promise<{
  user: { id: string; email?: string } | null;
  profile: CurrentUserProfile | null;
}> {
  if (!isSupabaseServerConfigured()) return { user: null, profile: null };

  const supabase = await createSupabaseServerClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError) throw new Error(`Tidak dapat memverifikasi sesi: ${authError.message}`);
  if (!user) return { user: null, profile: null };

  const { data, error } = await supabase
    .from("profiles")
    .select("id, role, is_verified_partner, koin_ilmu_balance")
    .eq("id", user.id)
    .maybeSingle();
  if (error) throw new Error(`Tidak dapat membaca profil: ${error.message}`);
  if (!data || !isAppRole(data.role)) return { user: { id: user.id, email: user.email }, profile: null };

  const koinBalance = Number(data.koin_ilmu_balance);
  if (!Number.isSafeInteger(koinBalance) || koinBalance < 0) {
    throw new Error("Saldo Koin Ilmu profil tidak berada dalam rentang angka yang aman.");
  }

  return {
    user: { id: user.id, email: user.email },
    profile: {
      id: data.id,
      role: data.role,
      is_verified_partner: data.is_verified_partner,
      koin_ilmu_balance: koinBalance
    }
  };
}
