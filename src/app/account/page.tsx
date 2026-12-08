import Link from "next/link";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { PasswordResetForm } from "@/components/auth/password-reset-form";
import { getCurrentUserAndProfile, isSupabaseServerConfigured } from "@/lib/supabase/server";

export const metadata = { title: "Akun — Darul Ilmi" };

export default async function AccountPage({
  searchParams
}: {
  searchParams: Promise<{ recovery?: string }>;
}) {
  const { recovery } = await searchParams;
  const context = isSupabaseServerConfigured()
    ? await getCurrentUserAndProfile()
    : { user: null, profile: null };

  return (
    <main className="mx-auto min-h-screen max-w-2xl px-4 py-12">
      <Link href="/" className="font-bold text-emerald">Darul Ilmi</Link>
      <section className="mt-8 rounded-2xl border border-[#ebe7dd] bg-white p-7 shadow-card">
        <h1 className="text-2xl font-bold">Akun saya</h1>
        {!context.user ? (
          <div className="mt-4 space-y-3">
            <p className="text-sm text-charcoal/65">Masuk untuk melihat profil dan pesanan Anda.</p>
            <Link href="/login" className="inline-block rounded-lg bg-emerald px-4 py-2 text-sm font-semibold text-white">Masuk</Link>
          </div>
        ) : (
          <div className="mt-5 space-y-3 text-sm">
            <p>Email: {context.user.email}</p>
            <p>Peran: {context.profile?.role ?? "Profil belum tersedia"}</p>
            {context.profile && <p>Saldo Koin Ilmu: {context.profile.koin_ilmu_balance}</p>}
            {recovery === "1" && <PasswordResetForm />}
            <div className="pt-2"><SignOutButton /></div>
          </div>
        )}
      </section>
    </main>
  );
}
