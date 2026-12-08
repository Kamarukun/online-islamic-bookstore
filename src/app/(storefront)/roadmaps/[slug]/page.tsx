import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpenCheck } from "lucide-react";
import { LearningPackageActions } from "@/components/learning/learning-package-actions";
import { getRoadmap } from "@/features/learning/data";

const levels: Record<string, string> = { beginner: "Dasar", intermediate: "Menengah", advanced: "Lanjut" };

export async function generateMetadata({
  params
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const roadmap = await getRoadmap(slug);
  if (!roadmap) return { title: "Roadmap tidak ditemukan — Darul Ilmi" };
  return {
    title: `${roadmap.title} — Learning Roadmap Darul Ilmi`,
    description: roadmap.description || `Jalur belajar ${levels[roadmap.level] ?? roadmap.level} dengan ${roadmap.books.length} kitab pilihan.`,
    openGraph: { title: roadmap.title, description: roadmap.description }
  };
}

export default async function RoadmapDetailPage({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const roadmap = await getRoadmap(slug);
  if (!roadmap) notFound();

  const totalVolumes = roadmap.books.reduce((total, book) => total + book.volumeCount, 0);
  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Link href="/roadmaps" className="inline-flex items-center gap-2 text-sm font-semibold text-emerald hover:underline"><ArrowLeft size={15} /> Semua roadmap</Link>
      <header className="mt-5 rounded-2xl bg-emerald p-6 text-white sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[.16em] text-[#e1c98e]">{levels[roadmap.level] ?? roadmap.level}</p>
        <h1 className="mt-2 text-3xl font-bold">{roadmap.title}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-white/75">{roadmap.description}</p>
        <p className="mt-4 text-xs text-white/70">{roadmap.books.length} kitab · {totalVolumes} jilid</p>
      </header>
      <section className="mt-8">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div><p className="text-xs font-semibold uppercase tracking-wider text-gold">Urutan belajar</p><h2 className="mt-1 text-xl font-bold">Prasyarat hingga lanjutan</h2></div>
          <span className="hidden text-xs text-charcoal/50 sm:block">Kitab diurutkan berdasarkan posisi belajar</span>
        </div>
        <ol className="space-y-4">
          {roadmap.books.map((book, index) => (
            <li key={book.id} className="grid gap-4 rounded-2xl border border-[#ebe7dd] bg-white p-5 sm:grid-cols-[3rem_1fr_auto] sm:items-center">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-cream font-bold text-emerald">{index + 1}</span>
              <div>
                <Link href={`/books/${book.slug}`} className="font-semibold hover:text-emerald">{book.title}</Link>
                <p className="font-arabic mt-1 text-right text-lg text-charcoal/60" dir="rtl" lang="ar">{book.arabicTitle}</p>
                <p className="mt-1 text-xs text-charcoal/55">Muallif: {book.author} · {book.volumeCount} jilid · {book.durationWeeks ? `${book.durationWeeks} pekan` : "Durasi fleksibel"}</p>
                <p className="mt-2 text-sm text-charcoal/65">{book.objective}</p>
                {index > 0 && <p className="mt-2 text-xs text-gold">Prasyarat: {roadmap.books[index - 1].title}</p>}
                {index < roadmap.books.length - 1 && <p className="mt-1 text-xs text-charcoal/50">Tahap lanjutan: {roadmap.books[index + 1].title}</p>}
              </div>
              <LearningPackageActions books={[book]} packageLabel={book.title} singleBookOnly />
            </li>
          ))}
          {!roadmap.books.length && <li className="rounded-xl bg-white p-5 text-sm text-charcoal/60">Kitab untuk roadmap ini belum tersedia.</li>}
        </ol>
      </section>
      {!!roadmap.books.length && (
        <section className="mt-8 rounded-2xl border border-[#e8dfcb] bg-cream p-5 sm:p-6">
          <div className="mb-4 flex items-center gap-3"><BookOpenCheck className="text-emerald" size={21} /><div><h2 className="font-bold">Siapkan seluruh rangkaian</h2><p className="text-sm text-charcoal/60">Tambahkan semua kitab roadmap ini ke keranjang sekaligus.</p></div></div>
          <LearningPackageActions books={roadmap.books} packageLabel={roadmap.title} />
        </section>
      )}
      <Link href="/roadmaps" className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-emerald hover:underline">Jelajahi roadmap lain <ArrowRight size={15} /></Link>
    </main>
  );
}
