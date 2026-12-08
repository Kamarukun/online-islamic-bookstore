import Link from "next/link";
import { ArrowRight, GraduationCap } from "lucide-react";
import { getRoadmaps } from "@/features/learning/data";

export const metadata = {
  title: "Learning Roadmap — Darul Ilmi",
  description: "Jalur belajar kitab bertingkat dari dasar, menengah, hingga lanjut."
};

const levels: Record<string, string> = {
  beginner: "Dasar",
  intermediate: "Menengah",
  advanced: "Lanjut"
};

export default async function RoadmapsPage() {
  const roadmaps = await getRoadmaps();
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[.16em] text-gold">Belajar bertahap</p>
        <h1 className="mt-2 text-3xl font-bold">Learning Roadmap</h1>
        <p className="mt-3 text-sm leading-6 text-charcoal/65">Pilih jalur sesuai tahap belajar. Setiap roadmap menyusun kitab prasyarat dan bacaan lanjutan agar perjalanan ilmu lebih terarah.</p>
      </header>
      <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {roadmaps.map((roadmap) => (
          <article key={roadmap.slug} className="flex flex-col rounded-2xl border border-[#ebe7dd] bg-white p-5 shadow-card">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-cream text-emerald"><GraduationCap size={22} /></span>
            <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-gold">{levels[roadmap.level] ?? roadmap.level}</p>
            <h2 className="mt-1 text-lg font-bold">{roadmap.title}</h2>
            <p className="mt-2 text-sm leading-6 text-charcoal/60">{roadmap.description}</p>
            <ol className="mt-4 space-y-2 border-l-2 border-[#e6ddc9] pl-4">
              {roadmap.books.slice(0, 3).map((book) => (
                <li key={book.id} className="text-sm">
                  <Link href={`/books/${book.slug}`} className="font-medium hover:text-emerald">{book.position}. {book.title}</Link>
                  <span className="block text-xs text-charcoal/50">{book.durationWeeks ? `${book.durationWeeks} pekan` : "Kitab berurutan"}</span>
                </li>
              ))}
            </ol>
            <Link href={`/roadmaps/${roadmap.slug}`} className="mt-auto inline-flex items-center gap-2 pt-5 text-sm font-semibold text-emerald hover:underline">
              Lihat roadmap <ArrowRight size={15} />
            </Link>
          </article>
        ))}
        {!roadmaps.length && <p className="rounded-xl bg-white p-6 text-sm text-charcoal/60">Belum ada learning roadmap yang dipublikasikan.</p>}
      </div>
    </main>
  );
}
