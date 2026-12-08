import Link from "next/link";
import {
  ArrowRight, BookOpenCheck, Coins, GraduationCap, Handshake, Search, Truck
} from "lucide-react";
import { StoreHeader } from "@/components/store-header";
import { BookCard } from "@/components/book-card";
import { getShowcaseBooks } from "@/features/catalog/server-data";
import { getCurricula, getRoadmaps } from "@/features/learning/data";

export const metadata = {
  title: "Darul Ilmi — Perpustakaan Kitab & Pembelajaran Islam",
  description: "Jelajahi kitab klasik, buku Islam kontemporer, kurikulum pesantren, dan roadmap belajar yang terarah."
};

const categories = [
  { title: "Al-Qur'an & Tafsir", arabic: "القرآن والتفسير", slug: "Tafsir" },
  { title: "Hadis", arabic: "الحديث", slug: "Hadis" },
  { title: "Fikih", arabic: "الفقه", slug: "Fikih" },
  { title: "Akidah", arabic: "العقيدة", slug: "Akidah" },
  { title: "Bahasa Arab", arabic: "اللغة العربية", slug: "Bahasa Arab" },
  { title: "Adab & Tarbiyah", arabic: "الأدب والتربية", slug: "Pendidikan" }
];

const formatLevel = (level: string) => ({
  beginner: "Dasar",
  intermediate: "Menengah",
  advanced: "Lanjut"
}[level] ?? level);

export default async function HomePage() {
  const [catalogBooks, roadmaps, curricula] = await Promise.all([
    getShowcaseBooks(),
    getRoadmaps(),
    getCurricula()
  ]);
  const popularBooks = [...catalogBooks].sort((a, b) => b.popularity - a.popularity).slice(0, 4);
  const newestBooks = [...catalogBooks]
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, 4);

  return (
    <>
      <StoreHeader />
      <main>
        <section className="relative overflow-hidden bg-emerald">
          <div className="absolute inset-y-0 right-0 hidden w-1/2 opacity-20 lg:block" aria-hidden="true">
            <div className="absolute right-16 top-12 h-72 w-72 rounded-full border border-[#f7f3e9]" />
            <div className="absolute right-32 top-28 h-56 w-56 rounded-full border border-[#f7f3e9]" />
          </div>
          <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-[1.05fr_.95fr] lg:items-center lg:px-8">
            <div className="text-white">
              <span className="inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-[#ead8ad]">
                Perpustakaan ilmu dalam genggaman
              </span>
              <h1 className="mt-5 max-w-xl text-4xl font-semibold leading-tight sm:text-5xl">
                Menemani setiap langkah dalam <span className="text-[#e1c98e]">menuntut ilmu.</span>
              </h1>
              <p className="mt-5 max-w-lg text-sm leading-7 text-white/75">
                Telusuri kitab turats, buku Islam kontemporer, dan panduan belajar yang dikurasi untuk perjalanan ilmu Anda.
              </p>
              <form action="/katalog" method="get" className="mt-7 flex max-w-xl rounded-xl bg-white p-1.5 shadow-lg">
                <Search size={19} className="my-auto ml-3 shrink-0 text-charcoal/45" />
                <input
                  type="search"
                  name="q"
                  dir="auto"
                  aria-label="Cari judul kitab dalam bahasa Arab atau Latin"
                  placeholder="Cari kitab dalam bahasa Arab atau Latin"
                  className="min-w-0 flex-1 border-0 bg-transparent px-3 py-2.5 text-sm text-charcoal outline-none"
                />
                <button className="rounded-lg bg-[#c6a15b] px-4 py-2.5 text-sm font-bold text-charcoal hover:bg-[#d4b674]">
                  Cari
                </button>
              </form>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link href="/katalog" className="inline-flex items-center gap-2 rounded-lg border border-white/30 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/10">
                  Jelajahi katalog <ArrowRight size={16} />
                </Link>
                <Link href="/roadmaps" className="rounded-lg px-4 py-2.5 text-sm font-semibold text-[#e1c98e] hover:bg-white/10">
                  Mulai belajar
                </Link>
              </div>
              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-xs text-white/70">
                <span className="flex items-center gap-2"><BookOpenCheck size={15} /> Koleksi terkurasi</span>
                <span className="flex items-center gap-2"><Truck size={15} /> Pengiriman ke seluruh Indonesia</span>
              </div>
            </div>
            <div className="relative mx-auto grid w-full max-w-md grid-cols-2 gap-4">
              {popularBooks.slice(0, 2).map((book, index) => (
                <div key={book.id} className={index === 0 ? "mt-7" : ""}>
                  <BookCard book={book} />
                </div>
              ))}
              <div className="absolute -bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-3 whitespace-nowrap rounded-xl border border-[#eee9dd] bg-white px-4 py-3 shadow-lg">
                <span className="grid h-9 w-9 place-items-center rounded-lg bg-[#f5efdf] text-gold"><Coins size={18} /></span>
                <span><span className="block text-xs font-bold">Koin Ilmu</span><span className="block text-[10px] text-charcoal/55">Belanja sambil mengumpulkan kebaikan</span></span>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div><p className="text-xs font-semibold uppercase tracking-[.16em] text-gold">Jelajahi ilmu</p><h2 className="mt-2 text-2xl font-bold">Bidang kajian</h2></div>
            <Link href="/katalog" className="flex items-center gap-1 text-sm font-semibold text-emerald hover:underline">Semua kategori <ArrowRight size={15} /></Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {categories.map((category) => (
              <Link key={category.slug} href={`/katalog?category=${encodeURIComponent(category.slug)}`}
                className="rounded-xl border border-[#ebe7dd] bg-white p-4 text-center transition hover:-translate-y-0.5 hover:border-emerald/30 hover:shadow-card">
                <span className="font-arabic block text-lg text-emerald" dir="rtl" lang="ar">{category.arabic}</span>
                <span className="mt-2 block text-sm font-semibold">{category.title}</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="bg-[#FCFBF8]">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <div className="mb-6 flex items-end justify-between gap-4">
              <div><p className="text-xs font-semibold uppercase tracking-[.16em] text-gold">Pilihan pembaca</p><h2 className="mt-2 text-2xl font-bold">Buku populer</h2></div>
              <Link href="/katalog" className="flex items-center gap-1 text-sm font-semibold text-emerald hover:underline">Semua buku <ArrowRight size={15} /></Link>
            </div>
            {popularBooks.length ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {popularBooks.map((book) => <BookCard key={book.slug} book={book} />)}
              </div>
            ) : <p className="rounded-xl bg-white p-6 text-sm text-charcoal/60">Belum ada buku populer yang dipublikasikan.</p>}
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div><p className="text-xs font-semibold uppercase tracking-[.16em] text-gold">Koleksi terbaru</p><h2 className="mt-2 text-2xl font-bold">Baru diterbitkan</h2></div>
            <Link href="/katalog?sort=newest" className="flex items-center gap-1 text-sm font-semibold text-emerald hover:underline">Lihat katalog <ArrowRight size={15} /></Link>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {newestBooks.map((book) => <BookCard key={book.slug} book={book} />)}
          </div>
        </section>

        <section className="bg-cream">
          <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:px-8">
            <div>
              <div className="mb-5 flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-emerald text-white"><GraduationCap size={22} /></span>
                <div><p className="text-xs font-semibold uppercase tracking-[.14em] text-gold">Belajar bertahap</p><h2 className="text-xl font-bold">Learning Roadmap</h2></div>
              </div>
              <div className="space-y-3">
                {roadmaps.slice(0, 3).map((roadmap) => (
                  <Link key={roadmap.slug} href={`/roadmaps/${roadmap.slug}`}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#e7e1d4] bg-white p-4 hover:border-emerald/40">
                    <span><span className="block font-semibold">{roadmap.title}</span><span className="mt-1 block text-xs text-charcoal/55">{formatLevel(roadmap.level)} · {roadmap.books.length} kitab</span></span>
                    <ArrowRight size={17} className="shrink-0 text-emerald" />
                  </Link>
                ))}
                {!roadmaps.length && <p className="rounded-xl bg-white p-4 text-sm text-charcoal/55">Roadmap akan segera tersedia.</p>}
              </div>
              <Link href="/roadmaps" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-emerald hover:underline">Jelajahi semua roadmap <ArrowRight size={15} /></Link>
            </div>
            <div>
              <div className="mb-5 flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#C6A15B] text-charcoal"><BookOpenCheck size={21} /></span>
                <div><p className="text-xs font-semibold uppercase tracking-[.14em] text-gold">Untuk pesantren & lembaga</p><h2 className="text-xl font-bold">Paket kurikulum</h2></div>
              </div>
              <div className="space-y-3">
                {curricula.slice(0, 2).map((curriculum) => (
                  <Link key={curriculum.slug} href={`/curricula/${curriculum.slug}`}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#e7e1d4] bg-white p-4 hover:border-emerald/40">
                    <span><span className="block font-semibold">{curriculum.title}</span><span className="mt-1 block text-xs text-charcoal/55">{formatLevel(curriculum.level)} · {curriculum.semester || curriculum.academicYear} · {curriculum.books.length} judul</span></span>
                    <ArrowRight size={17} className="shrink-0 text-emerald" />
                  </Link>
                ))}
                {!curricula.length && <p className="rounded-xl bg-white p-4 text-sm text-charcoal/55">Paket kurikulum akan segera tersedia.</p>}
              </div>
              <Link href="/curricula" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-emerald hover:underline">Lihat paket kurikulum <ArrowRight size={15} /></Link>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid overflow-hidden rounded-2xl bg-[#145A45] text-white md:grid-cols-[1.1fr_.9fr]">
            <div className="p-7 sm:p-10">
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-[#e1c98e]">Momen Hari Besar Islam</span>
              <h2 className="mt-4 text-2xl font-bold">Bekali perjalanan ibadah dan belajar</h2>
              <p className="mt-3 max-w-lg text-sm leading-6 text-white/75">Pilih kitab sesuai tahap belajar, susun paket untuk keluarga atau kelas, dan simpan daftar bacaan Anda.</p>
              <Link href="/bundles/custom" className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#C6A15B] px-4 py-2.5 text-sm font-bold text-charcoal hover:bg-[#d4b674]">
                Susun paket pilihan <ArrowRight size={15} />
              </Link>
            </div>
            <div className="flex flex-col justify-center bg-[#F7F3E9] p-7 text-charcoal sm:p-10">
              <div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-xl bg-white text-gold"><Coins size={22} /></span><h3 className="text-lg font-bold">Koin Ilmu</h3></div>
              <p className="mt-3 text-sm leading-6 text-charcoal/65">Program loyalitas untuk mengapresiasi transaksi yang memenuhi syarat. Saldo dan penukaran diproses sesuai kebijakan akun.</p>
              <Link href="/account" className="mt-4 text-sm font-semibold text-emerald hover:underline">Lihat akun dan saldo <ArrowRight size={14} className="inline" /></Link>
            </div>
          </div>
        </section>

        <section id="kemitraan" className="border-y border-[#ebe7dd] bg-white">
          <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
            <div className="flex items-start gap-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-emerald text-white"><Handshake size={23} /></span>
              <div><h2 className="font-bold">Tumbuh bersama mitra pendidikan</h2><p className="mt-1 max-w-xl text-sm text-charcoal/65">Partner Educator dan Wholesale Buyer dapat mengajukan verifikasi untuk akses program yang sesuai.</p></div>
            </div>
            <Link href="/partnerships" className="shrink-0 rounded-lg border border-emerald px-4 py-2.5 text-sm font-semibold text-emerald hover:bg-cream">Pelajari kemitraan</Link>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="mb-6"><p className="text-xs font-semibold uppercase tracking-[.16em] text-gold">Suara komunitas</p><h2 className="mt-2 text-2xl font-bold">Ruang untuk bertumbuh bersama</h2><p className="mt-2 text-xs text-charcoal/45">Contoh kutipan ilustratif; bukan ulasan pelanggan terverifikasi.</p></div>
          <div className="grid gap-4 md:grid-cols-3">
            {[
              ["Koleksi yang tertata", "Mudah menyusun bacaan berdasarkan bidang dan tingkat belajar."],
              ["Belajar lebih terarah", "Roadmap membantu merencanakan kitab prasyarat dan bacaan lanjutan."],
              ["Paket untuk kelas", "Kurikulum dan custom bundle memudahkan persiapan kebutuhan kelas."]
            ].map(([title, quote]) => (
              <blockquote key={title} className="rounded-xl border border-[#ebe7dd] bg-white p-5">
                <p className="text-sm leading-6 text-charcoal/70">“{quote}”</p>
                <footer className="mt-4 text-xs font-semibold text-emerald">{title}</footer>
              </blockquote>
            ))}
          </div>
        </section>
      </main>
      <footer className="bg-[#173b30] text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-8 text-xs text-white/65 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>© 2026 Darul Ilmi. Tumbuh bersama ilmu.</p>
          <nav className="flex flex-wrap gap-x-5 gap-y-2">
            <Link href="/roadmaps" className="hover:text-white">Roadmap</Link>
            <Link href="/curricula" className="hover:text-white">Kurikulum</Link>
            <Link href="/partnerships" className="hover:text-white">Kemitraan</Link>
            <Link href="/support" className="hover:text-white">Bantuan</Link>
          </nav>
        </div>
      </footer>
    </>
  );
}
