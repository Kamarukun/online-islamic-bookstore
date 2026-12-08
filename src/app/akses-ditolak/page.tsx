import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { RoleSwitcher } from "@/components/dashboard/role-switcher";
import { getRequestDashboardRole } from "@/lib/dashboard-layout-data";

export const metadata = { title: "Akses terbatas — Darul Ilmi" };

export default async function AccessDeniedPage({
  searchParams
}: {
  searchParams: Promise<{ reason?: string }>;
}) {
  const { reason } = await searchParams;
  const { role, roleSwitcherEnabled } = await getRequestDashboardRole();
  const message = reason === "supabase-not-configured"
    ? "Akses akun belum tersedia karena Supabase belum dikonfigurasi."
    : reason === "partnership-not-verified"
      ? "Area mitra hanya tersedia setelah dokumen kemitraan terverifikasi."
      : reason === "profile-unavailable"
        ? "Profil atau hak akses akun belum tersedia. Hubungi administrator."
        : reason === "guest"
          ? "Role tamu tidak memiliki area dashboard. Pilih role lain untuk melanjutkan simulasi."
        : "Akun Anda belum memiliki hak untuk membuka halaman tersebut.";

  return (
    <main className="grid min-h-screen place-items-center px-4">
      <section className="max-w-md rounded-2xl border border-[#ebe7dd] bg-white p-8 text-center shadow-card">
        <ShieldAlert className="mx-auto text-gold" size={38} />
        <h1 className="mt-4 text-xl font-bold">Akses terbatas</h1>
        <p className="mt-2 text-sm leading-6 text-charcoal/65">{message}</p>
        {roleSwitcherEnabled && (
          <div className="mt-5 flex justify-center">
            <RoleSwitcher role={role} />
          </div>
        )}
        <Link href="/" className="mt-6 inline-flex rounded-lg bg-emerald px-4 py-2.5 text-sm font-semibold text-white">Kembali ke beranda</Link>
      </section>
    </main>
  );
}
