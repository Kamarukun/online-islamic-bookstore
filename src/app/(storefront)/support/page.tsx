import type { Metadata } from "next";
import { LifeBuoy } from "lucide-react";
import { SupportCenter } from "@/components/support/support-center";
import { listMySupportTicketsAction } from "@/lib/actions/support-actions";

export const metadata: Metadata = {
  title: "Bantuan & Konsultasi — Darul Ilmi",
  description: "Hubungi layanan bantuan Darul Ilmi dan lihat riwayat tiket akun."
};

export default async function SupportPage() {
  const result = await listMySupportTicketsAction();
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="mb-8 max-w-3xl">
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-cream text-emerald"><LifeBuoy size={22} /></span>
        <p className="mt-4 text-xs font-semibold uppercase tracking-[.16em] text-gold">Kami siap membantu</p>
        <h1 className="mt-2 text-3xl font-bold">Bantuan & konsultasi</h1>
        <p className="mt-3 text-sm leading-6 text-charcoal/65">Kirim pertanyaan dan pantau tiket bantuan yang terkait dengan akun Anda.</p>
      </header>
      <SupportCenter initialTickets={result.tickets} initialError={result.error} mode={result.mode} />
    </main>
  );
}
