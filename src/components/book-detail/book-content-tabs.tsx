"use client";

import { useMemo, useState } from "react";
import { BookOpenText, ChevronLeft, ChevronRight, Search, ScrollText } from "lucide-react";
import type { Book } from "@/features/catalog/types";
import type { BookEditorialContent } from "@/features/catalog/book-detail-data";

const tabs = [
  { id: "fihris", label: "Fihris", icon: BookOpenText },
  { id: "analysis", label: "Analisis isi", icon: ScrollText },
  { id: "preview", label: "Pratinjau", icon: BookOpenText }
] as const;

export function BookContentTabs({
  book,
  content
}: {
  book: Book;
  content: BookEditorialContent;
}) {
  const [activeTab, setActiveTab] = useState<(typeof tabs)[number]["id"]>("fihris");
  const [chapterSearch, setChapterSearch] = useState("");
  const [previewIndex, setPreviewIndex] = useState(0);
  const filteredChapters = useMemo(() => {
    const query = chapterSearch.trim().toLocaleLowerCase("id-ID");
    return content.chapters.filter((chapter) =>
      `${chapter.number} ${chapter.titleArabic} ${chapter.titleLatin}`
        .toLocaleLowerCase("id-ID")
        .includes(query)
    );
  }, [chapterSearch, content.chapters]);
  const preview = content.previewPages[previewIndex];

  return (
    <section className="rounded-2xl border border-[#ebe7dd] bg-white">
      <div className="flex overflow-x-auto border-b border-[#ebe7dd] px-3 sm:px-5" role="tablist" aria-label="Informasi buku">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            id={`tab-${id}`}
            type="button"
            role="tab"
            aria-selected={activeTab === id}
            aria-controls={`panel-${id}`}
            onClick={() => setActiveTab(id)}
            className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-4 text-sm font-semibold transition ${
              activeTab === id
                ? "border-emerald text-emerald"
                : "border-transparent text-charcoal/55 hover:text-emerald"
            }`}
          >
            <Icon size={16} />{label}
          </button>
        ))}
      </div>

      <div className="p-5 sm:p-7">
        {activeTab === "fihris" && (
          <div id="panel-fihris" role="tabpanel" aria-labelledby="tab-fihris">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold">Fihris / indeks bab</h2>
                <p className="mt-1 text-xs text-charcoal/55">Contoh struktur indeks — bukan transkripsi edisi penerbit.</p>
              </div>
              <label className="flex w-full max-w-xs items-center gap-2 rounded-lg border border-[#e7e2d7] px-3 py-2">
                <Search size={15} className="text-charcoal/45" />
                <input
                  value={chapterSearch}
                  onChange={(event) => setChapterSearch(event.target.value)}
                  placeholder="Cari bab..."
                  aria-label="Cari fihris"
                  className="min-w-0 flex-1 text-sm outline-none"
                />
              </label>
            </div>
            <div className="divide-y divide-[#f0ede6]">
              {filteredChapters.map((chapter) => (
                <div key={chapter.number} className="grid grid-cols-[2rem_1fr_auto] items-center gap-3 py-4">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-cream text-xs font-semibold text-emerald">{chapter.number}</span>
                  <div className="min-w-0">
                    <p className="font-arabic text-right text-lg" dir="rtl" lang="ar">{chapter.titleArabic}</p>
                    <p className="mt-0.5 text-sm text-charcoal/65" dir="ltr">{chapter.titleLatin}</p>
                  </div>
                  <span className="text-xs text-charcoal/50">hlm. {chapter.startPage}</span>
                </div>
              ))}
              {filteredChapters.length === 0 && (
                <p className="py-8 text-center text-sm text-charcoal/55">Tidak ada bab yang cocok dengan pencarian.</p>
              )}
            </div>
          </div>
        )}

        {activeTab === "analysis" && (
          <div id="panel-analysis" role="tabpanel" aria-labelledby="tab-analysis" className="space-y-5">
            <div>
              <h2 className="text-lg font-bold">Analisis isi</h2>
              <p className="mt-3 text-sm leading-7 text-charcoal/70">{book.description}</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <article className="rounded-xl bg-paper p-4">
                <h3 className="text-sm font-bold text-emerald">Metodologi penulis</h3>
                <p className="mt-2 text-sm leading-6 text-charcoal/65">{content.methodology}</p>
              </article>
              <article className="rounded-xl bg-paper p-4">
                <h3 className="text-sm font-bold text-emerald">Sasaran pembaca</h3>
                <p className="mt-2 text-sm leading-6 text-charcoal/65">{content.audience}</p>
              </article>
            </div>
            <p className="text-xs text-charcoal/45">Catatan substansi ini merupakan data editorial demo dan perlu verifikasi kurator.</p>
          </div>
        )}

        {activeTab === "preview" && preview && (
          <div id="panel-preview" role="tabpanel" aria-labelledby="tab-preview">
            <div className="mb-5">
              <h2 className="text-lg font-bold">Pratinjau halaman</h2>
              <p className="mt-1 text-xs text-charcoal/55">Ilustrasi tata letak, bukan cuplikan isi cetakan.</p>
            </div>
            <article className="mx-auto max-w-xl rounded-xl border border-[#e8e2d5] bg-[#fffefa] px-6 py-10 shadow-inner sm:px-12">
              <p className="mb-8 text-center text-xs text-charcoal/40">{book.title} · halaman contoh {preview.pageNumber}</p>
              <p className="font-arabic text-center text-2xl leading-[2.4] text-charcoal" dir="rtl" lang="ar">{preview.arabicText}</p>
              <p className="mt-7 border-t border-[#eee9df] pt-5 text-center text-sm leading-6 text-charcoal/65" dir="ltr" lang="id">{preview.note}</p>
              <p className="mt-8 text-center text-xs text-charcoal/40">[Contoh tampilan pratinjau]</p>
            </article>
            <div className="mt-5 flex items-center justify-center gap-4">
              <button
                type="button"
                disabled={previewIndex === 0}
                onClick={() => setPreviewIndex((index) => Math.max(0, index - 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-[#e7e2d7] px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={16} /> Sebelumnya
              </button>
              <span className="text-xs text-charcoal/55">{previewIndex + 1} / {content.previewPages.length}</span>
              <button
                type="button"
                disabled={previewIndex === content.previewPages.length - 1}
                onClick={() => setPreviewIndex((index) => Math.min(content.previewPages.length - 1, index + 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-[#e7e2d7] px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
              >
                Berikutnya <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
