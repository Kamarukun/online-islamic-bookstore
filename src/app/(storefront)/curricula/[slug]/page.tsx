import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, School } from "lucide-react";
import { LearningPackageActions } from "@/components/learning/learning-package-actions";
import { getCurriculum } from "@/features/learning/data";

const levels: Record<string, string> = { beginner: "Dasar", intermediate: "Menengah", advanced: "Lanjut" };

export async function generateMetadata({
  params
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const curriculum = await getCurriculum(slug);
  if (!curriculum) return { title: "Kurikulum tidak ditemukan — Darul Ilmi" };
  return {
    title: `${curriculum.title} — Darul Ilmi`,
    description: `Paket ${levels[curriculum.level] ?? curriculum.level}, ${curriculum.semester || curriculum.academicYear}, berisi ${curriculum.books.length} judul kitab.`,
    openGraph: { title: curriculum.title }
  };
}

export default async function CurriculumDetailPage({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const curriculum = await getCurriculum(slug);
  if (!curriculum) notFound();

  const volumes = curriculum.books.reduce((total, book) => total + book.volumeCount * book.quantity, 0);
  const copies = curriculum.books.reduce((total, book) => total + book.quantity, 0);
  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Link href="/curricula" className="inline-flex items-center gap-2 text-sm font-semibold text-emerald hover:underline"><ArrowLeft size={15} /> Semua kurikulum</Link>
      <header className="mt-5 rounded-2xl bg-emerald p-6 text-white sm:p-8">
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-white/10"><School size={22} /></span>
        <p className="mt-4 text-xs font-semibold uppercase tracking-[.16em] text-[#e1c98e]">{levels[curriculum.level] ?? curriculum.level} · {curriculum.semester || curriculum.academicYear}</p>
        <h1 className="mt-2 text-3xl font-bold">{curriculum.title}</h1>
        <p className="mt-2 text-sm text-white/75">{curriculum.organization || "Paket kurikulum umum"}</p>
        <p className="mt-4 text-xs text-white/70">{curriculum.books.length} judul · {copies} eksemplar · {volumes} jilid</p>
      </header>
      <section className="mt-8">
        <h2 className="mb-4 text-xl font-bold">Daftar kitab</h2>
        <ol className="space-y-3">
          {curriculum.books.map((book) => (
            <li key={book.id} className="flex flex-col gap-4 rounded-xl border border-[#ebe7dd] bg-white p-4 sm:flex-row sm:items-center">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-cream text-sm font-bold text-emerald">{book.position}</span>
              <div className="min-w-0 flex-1">
                <Link href={`/books/${book.slug}`} className="font-semibold hover:text-emerald">{book.title}</Link>
                <p className="font-arabic text-right text-base text-charcoal/60" dir="rtl" lang="ar">{book.arabicTitle}</p>
                <p className="text-xs text-charcoal/55">Muallif: {book.author} · {book.volumeCount} jilid per eksemplar · {book.quantity} eksemplar per santri</p>
              </div>
              <LearningPackageActions books={[book]} packageLabel={book.title} singleBookOnly />
            </li>
          ))}
        </ol>
      </section>
      <section className="mt-8 rounded-2xl border border-[#e8dfcb] bg-cream p-5 sm:p-6">
        <h2 className="text-lg font-bold">Pembelian santri atau lembaga</h2>
        <p className="mb-4 mt-2 text-sm text-charcoal/60">Jumlah paket mengikuti banyaknya santri/kelas; tiap kitab akan dimasukkan sesuai kuantitas kurikulum.</p>
        <LearningPackageActions books={curriculum.books} packageLabel={curriculum.title} />
      </section>
    </main>
  );
}
