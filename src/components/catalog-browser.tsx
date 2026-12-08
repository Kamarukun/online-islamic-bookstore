"use client";

import { useMemo, useState } from "react";
import { BookOpen, LayoutGrid, List, Search, SlidersHorizontal, X } from "lucide-react";
import type { Book, CatalogFilters } from "@/features/catalog/types";
import { BookCard } from "@/components/book-card";

type Options = {
  categories: string[];
  schools: string[];
  difficulties: string[];
  publishers: string[];
  papers: string[];
  coverTypes: string[];
};

type Props = { initialBooks: Book[]; options: Options };

const selectClass = "mt-1 w-full rounded-lg border border-[#e7e2d7] bg-white px-3 py-2.5 text-sm text-charcoal outline-none focus:border-emerald";

export function CatalogBrowser({ initialBooks, options }: Props) {
  const [filters, setFilters] = useState<CatalogFilters>({ sort: "popular" });
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [search, setSearch] = useState("");
  const [layout, setLayout] = useState<"grid" | "list">("grid");

  const filteredBooks = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("id-ID");
    const filtered = initialBooks.filter((book) => {
      const text = `${book.title} ${book.arabicTitle} ${book.author} ${book.editor} ${book.publisher} ${book.category}`.toLocaleLowerCase("id-ID");
      return (
        (!query || text.includes(query)) &&
        (!filters.category || book.category === filters.category) &&
        (!filters.school || book.school === filters.school) &&
        (!filters.difficulty || book.difficulty === filters.difficulty) &&
        (!filters.publisher || book.publisher === filters.publisher) &&
        (!filters.paper || book.paper === filters.paper) &&
        (!filters.coverType || book.coverType === filters.coverType) &&
        (!minPrice || book.price >= Number(minPrice)) &&
        (!maxPrice || book.price <= Number(maxPrice)) &&
        (!filters.inStock || book.stock > 0)
      );
    });

    return filtered.sort((a, b) => {
      switch (filters.sort) {
        case "newest": return b.publishedAt.localeCompare(a.publishedAt);
        case "price-asc": return a.price - b.price;
        case "price-desc": return b.price - a.price;
        default: return b.popularity - a.popularity;
      }
    });
  }, [filters, initialBooks, maxPrice, minPrice, search]);

  function updateFilter(key: keyof CatalogFilters, value: string | boolean) {
    setFilters((current) => ({ ...current, [key]: value || undefined }));
  }

  function resetFilters() {
    setFilters({ sort: "popular" });
    setMinPrice("");
    setMaxPrice("");
    setSearch("");
  }

  return (
    <>
      <section className="relative overflow-hidden bg-emerald text-white">
        <div className="absolute -right-20 -top-24 h-80 w-80 rounded-full border border-white/10" />
        <div className="absolute -right-8 -top-12 h-56 w-56 rounded-full border border-white/10" />
        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[.22em] text-[#dfc78f]">Katalog Darul Ilmi</p>
          <h1 className="max-w-2xl text-3xl font-semibold leading-tight sm:text-4xl">Temukan kitab dan buku untuk perjalanan ilmu Anda.</h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-white/75">Kurasi literatur Islam dari dasar hingga tingkat lanjut, untuk belajar mandiri maupun kebutuhan pesantren.</p>
          <label className="mt-7 flex max-w-2xl items-center gap-3 rounded-xl bg-white px-4 py-3.5 text-charcoal shadow-lg">
            <Search size={19} className="shrink-0 text-emerald" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="w-full bg-transparent text-sm outline-none placeholder:text-charcoal/40"
              placeholder="Cari judul, penulis, atau teks Arab..."
              aria-label="Cari judul, penulis, atau teks Arab"
            />
            {search && <button type="button" onClick={() => setSearch("")} aria-label="Hapus pencarian"><X size={16} /></button>}
          </label>
          <p className="mt-2 text-[11px] text-white/60">Pencarian mendukung judul Latin dan Arab.</p>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-charcoal/50"><span>Beranda</span><span>/</span><span className="text-emerald">Katalog</span></div>
            <h2 className="mt-3 text-2xl font-bold">Jelajahi koleksi</h2>
            <p className="mt-1 text-sm text-charcoal/55">Kitab pilihan untuk berbagai bidang keilmuan.</p>
          </div>
          <div className="flex items-center gap-2">
            <label className="sr-only" htmlFor="sort">Urutkan buku</label>
            <select id="sort" value={filters.sort ?? "popular"} onChange={(event) => updateFilter("sort", event.target.value)} className="rounded-lg border border-[#e7e2d7] bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald">
              <option value="popular">Paling populer</option>
              <option value="newest">Terbaru</option>
              <option value="price-asc">Harga terendah</option>
              <option value="price-desc">Harga tertinggi</option>
            </select>
            <div className="hidden rounded-lg border border-[#e7e2d7] bg-white p-1 sm:flex">
              <button type="button" aria-label="Tampilan grid" onClick={() => setLayout("grid")} className={`rounded-md p-1.5 ${layout === "grid" ? "bg-emerald text-white" : "text-charcoal/50"}`}><LayoutGrid size={17} /></button>
              <button type="button" aria-label="Tampilan daftar" onClick={() => setLayout("list")} className={`rounded-md p-1.5 ${layout === "list" ? "bg-emerald text-white" : "text-charcoal/50"}`}><List size={17} /></button>
            </div>
          </div>
        </div>

        <div className="grid gap-7 lg:grid-cols-[238px_1fr]">
          <aside className="h-fit rounded-2xl border border-[#ebe7dd] bg-white p-5">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 font-semibold"><SlidersHorizontal size={16} className="text-emerald" /> Filter</h3>
              <button type="button" onClick={resetFilters} className="text-xs font-medium text-emerald hover:underline">Reset</button>
            </div>
            <div className="mt-5 space-y-4">
              <FilterSelect label="Bidang ilmu" value={filters.category ?? ""} options={options.categories} onChange={(value) => updateFilter("category", value)} />
              <FilterSelect label="Mazhab / aliran" value={filters.school ?? ""} options={options.schools} onChange={(value) => updateFilter("school", value)} />
              <FilterSelect label="Tingkat" value={filters.difficulty ?? ""} options={options.difficulties} onChange={(value) => updateFilter("difficulty", value)} />
              <FilterSelect label="Penerbit" value={filters.publisher ?? ""} options={options.publishers} onChange={(value) => updateFilter("publisher", value)} />
              <FilterSelect label="Jenis kertas" value={filters.paper ?? ""} options={options.papers} onChange={(value) => updateFilter("paper", value)} />
              <FilterSelect label="Jenis sampul" value={filters.coverType ?? ""} options={options.coverTypes} onChange={(value) => updateFilter("coverType", value)} />
              <div>
                <label className="text-xs font-semibold text-charcoal/75">Rentang harga</label>
                <div className="mt-1 flex gap-2">
                  <input aria-label="Harga minimum" inputMode="numeric" min="0" type="number" value={minPrice} onChange={(event) => setMinPrice(event.target.value)} placeholder="Min" className="w-1/2 rounded-lg border border-[#e7e2d7] px-2.5 py-2 text-xs outline-none focus:border-emerald" />
                  <input aria-label="Harga maksimum" inputMode="numeric" min="0" type="number" value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} placeholder="Maks" className="w-1/2 rounded-lg border border-[#e7e2d7] px-2.5 py-2 text-xs outline-none focus:border-emerald" />
                </div>
                {minPrice && maxPrice && Number(minPrice) > Number(maxPrice) && <p className="mt-1 text-[11px] text-red-700">Harga minimum melebihi maksimum.</p>}
              </div>
              <label className="flex cursor-pointer items-center gap-2 text-xs text-charcoal/75">
                <input type="checkbox" checked={Boolean(filters.inStock)} onChange={(event) => updateFilter("inStock", event.target.checked)} className="h-4 w-4 accent-[#145A45]" />
                Hanya yang tersedia
              </label>
            </div>
          </aside>

          <section aria-live="polite">
            <div className="mb-4 flex items-center justify-between text-sm text-charcoal/55">
              <span><strong className="text-charcoal">{filteredBooks.length}</strong> buku ditemukan</span>
              <span className="hidden items-center gap-1 sm:flex"><BookOpen size={15} /> Koleksi terkurasi</span>
            </div>
            {filteredBooks.length ? (
              <div className={layout === "list" ? "grid gap-4" : "grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"}>
                {filteredBooks.map((book) => <BookCard key={book.id} book={book} list={layout === "list"} />)}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-[#d9d3c6] bg-white px-6 py-16 text-center">
                <BookOpen className="mx-auto text-charcoal/30" size={34} />
                <h3 className="mt-3 font-semibold">Buku tidak ditemukan</h3>
                <p className="mt-1 text-sm text-charcoal/55">Coba ubah kata kunci atau longgarkan filter Anda.</p>
                <button type="button" onClick={resetFilters} className="mt-4 rounded-lg bg-emerald px-4 py-2 text-sm font-semibold text-white">Hapus semua filter</button>
              </div>
            )}
          </section>
        </div>
      </main>
    </>
  );
}

function FilterSelect({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (value: string) => void }) {
  return (
    <div>
      <label className="text-xs font-semibold text-charcoal/75">{label}</label>
      <select value={value} onChange={(event) => onChange(event.target.value)} className={selectClass}>
        <option value="">Semua</option>
        {options.map((option) => <option key={option} value={option}>{option}</option>)}
      </select>
    </div>
  );
}
