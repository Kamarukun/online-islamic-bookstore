import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BadgeCheck, BookOpenCheck, Boxes, Handshake } from "lucide-react";
import { PartnershipApplicationForm } from "@/components/partnerships/partnership-application-form";

export const metadata: Metadata = {
  title: "Kemitraan Pendidikan — Darul Ilmi",
  description: "Pelajari program Partner Educator dan Wholesale Buyer untuk lembaga pendidikan."
};

export default function PartnershipsPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[.16em] text-gold">Tumbuh bersama</p>
        <h1 className="mt-2 text-3xl font-bold">Kemitraan Pendidikan</h1>
        <p className="mt-3 text-sm leading-6 text-charcoal/65">Kami membantu pendidik, pesantren, dan lembaga mendapatkan akses koleksi serta pengadaan kitab yang lebih terarah.</p>
      </header>
      <div className="mt-8 grid gap-5 md:grid-cols-2">
        <article className="rounded-2xl border border-[#ebe7dd] bg-white p-6">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-cream text-emerald"><BookOpenCheck size={22} /></span>
          <h2 className="mt-4 text-xl font-bold">Partner Educator</h2>
          <p className="mt-2 text-sm leading-6 text-charcoal/65">Untuk pengajar dan kurator pendidikan yang menyusun bacaan serta roadmap pembelajaran bagi komunitasnya.</p>
          <ul className="mt-4 space-y-2 text-sm text-charcoal/70">
            <li className="flex gap-2"><BadgeCheck size={16} className="shrink-0 text-emerald" /> Profil mitra terverifikasi setelah peninjauan.</li>
            <li className="flex gap-2"><BadgeCheck size={16} className="shrink-0 text-emerald" /> Akses program dan penawaran sesuai kebijakan yang berlaku.</li>
          </ul>
        </article>
        <article className="rounded-2xl border border-[#ebe7dd] bg-white p-6">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-cream text-emerald"><Boxes size={22} /></span>
          <h2 className="mt-4 text-xl font-bold">Wholesale Buyer</h2>
          <p className="mt-2 text-sm leading-6 text-charcoal/65">Untuk pesantren, toko, dan lembaga yang mengadakan kitab dalam jumlah banyak.</p>
          <ul className="mt-4 space-y-2 text-sm text-charcoal/70">
            <li className="flex gap-2"><BadgeCheck size={16} className="shrink-0 text-emerald" /> Harga bertingkat mengikuti kuantitas dan ketentuan katalog.</li>
            <li className="flex gap-2"><BadgeCheck size={16} className="shrink-0 text-emerald" /> Rencanakan pengadaan melalui paket kurikulum atau custom bundle.</li>
          </ul>
        </article>
      </div>
      <div className="mt-8 grid gap-8 lg:grid-cols-[.8fr_1.2fr]">
        <aside className="h-fit rounded-2xl bg-emerald p-6 text-white">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-white/10"><Handshake size={22} /></span>
          <h2 className="mt-4 text-xl font-bold">Tahapan pengajuan</h2>
          <ol className="mt-4 space-y-3 text-sm leading-6 text-white/75">
            <li>1. Kirim data lembaga dan dokumen pendukung.</li>
            <li>2. Tim kemitraan meninjau kelengkapan dan kebutuhan.</li>
            <li>3. Status akun diperbarui setelah keputusan admin.</li>
          </ol>
          <Link href="/curricula" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#e1c98e] hover:underline">Lihat paket kurikulum <ArrowRight size={15} /></Link>
        </aside>
        <PartnershipApplicationForm />
      </div>
    </main>
  );
}
