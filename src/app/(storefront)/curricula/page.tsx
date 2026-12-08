import Link from "next/link";
import { ArrowRight, School } from "lucide-react";
import { getCurricula } from "@/features/learning/data";

export const metadata = {
  title: "Paket Kurikulum Pesantren — Darul Ilmi",
  description: "Daftar paket kitab pesantren berdasarkan tingkat dan semester."
};

const levels: Record<string, string> = { beginner: "Dasar", intermediate: "Menengah", advanced: "Lanjut" };

export default async function CurriculaPage() {
  const curricula = await getCurricula();
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[.16em] text-gold">Kebutuhan santri dan lembaga</p>
        <h1 className="mt-2 text-3xl font-bold">Paket Kurikulum Pesantren</h1>
        <p className="mt-3 text-sm leading-6 text-charcoal/65">Lihat kitab per tingkat dan semester, estimasi jumlah jilid, lalu susun pembelian untuk santri atau lembaga pendidikan.</p>
      </header>
      <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {curricula.map((curriculum) => {
          const volumes = curriculum.books.reduce((total, book) => total + book.volumeCount * book.quantity, 0);
          const copies = curriculum.books.reduce((total, book) => total + book.quantity, 0);
          return (
            <article key={curriculum.slug} className="flex flex-col rounded-2xl border border-[#ebe7dd] bg-white p-5 shadow-card">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-cream text-emerald"><School size={21} /></span>
              <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-gold">{levels[curriculum.level] ?? curriculum.level} · {curriculum.semester || curriculum.academicYear}</p>
              <h2 className="mt-1 text-lg font-bold">{curriculum.title}</h2>
              <p className="mt-2 text-sm text-charcoal/60">{curriculum.organization || "Paket kurikulum umum"}</p>
              <p className="mt-3 text-xs text-charcoal/55">{curriculum.books.length} judul · {copies} eksemplar per paket · {volumes} jilid</p>
              <ul className="mt-4 space-y-2 border-t border-[#eee9dd] pt-4 text-sm">
                {curriculum.books.slice(0, 4).map((book) => <li key={book.id} className="flex justify-between gap-3"><span className="line-clamp-1">{book.title}</span><span className="shrink-0 text-charcoal/50">×{book.quantity}</span></li>)}
              </ul>
              <Link href={`/curricula/${curriculum.slug}`} className="mt-auto inline-flex items-center gap-2 pt-5 text-sm font-semibold text-emerald hover:underline">
                Detail & pembelian <ArrowRight size={15} />
              </Link>
            </article>
          );
        })}
        {!curricula.length && <p className="rounded-xl bg-white p-6 text-sm text-charcoal/60">Belum ada paket kurikulum yang dipublikasikan.</p>}
      </div>
    </main>
  );
}
