"use client";

import Link from "next/link";
import type { Book } from "@/features/catalog/types";
import type { BookEditorialContent, BookVariant } from "@/features/catalog/book-detail-data";
import { BookContentTabs } from "@/components/book-detail/book-content-tabs";
import { PurchasePanel } from "@/components/book-detail/purchase-panel";
import { ReviewsPanel } from "@/components/book-detail/reviews-panel";

export function BookDetail({
  book,
  variants,
  content,
  verifiedPartner
}: {
  book: Book;
  variants: BookVariant[];
  content: BookEditorialContent;
  verifiedPartner: boolean;
}) {
  return (
    <main className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-2 text-xs text-charcoal/50">
        <Link href="/" className="hover:text-emerald">Beranda</Link><span>/</span>
        <Link href="/katalog" className="hover:text-emerald">Katalog</Link><span>/</span>
        <span aria-current="page" className="line-clamp-1 text-emerald">{book.title}</span>
      </nav>

      <div className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section>
          <div className="grid gap-6 sm:grid-cols-[220px_1fr]">
            <div className="book-cover-pattern relative mx-auto flex aspect-[4/5] w-full max-w-[240px] items-center justify-center rounded-2xl shadow-card sm:mx-0" style={{ backgroundColor: book.coverColor }}>
              <div className="mx-5 flex h-[82%] w-[82%] flex-col items-center justify-center border border-white/35 px-3 text-center text-[#fffaf0]">
                <p className="font-arabic text-3xl leading-relaxed" dir="rtl" lang="ar">{book.arabicTitle}</p>
                <span className="my-3 h-px w-9 bg-gold" />
                <p className="text-xs font-semibold uppercase tracking-[.12em]" dir="ltr">{book.title}</p>
                <p className="absolute bottom-8 text-[9px] uppercase tracking-[.18em] text-white/65">{book.publisher}</p>
              </div>
              <span className="absolute bottom-3 right-3 rounded-full bg-white/90 px-2 py-1 text-[10px] font-semibold text-charcoal">Sampul demo</span>
            </div>

            <div className="flex flex-col justify-center">
              <span className="w-fit rounded-full bg-emerald/10 px-3 py-1 text-xs font-semibold text-emerald">{book.category}</span>
              <p className="font-arabic mt-4 text-right text-3xl leading-relaxed text-charcoal sm:text-4xl" dir="rtl" lang="ar">{book.arabicTitle}</p>
              <h1 className="mt-2 text-2xl font-bold leading-tight sm:text-3xl" dir="ltr" lang="id">{book.title}</h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-charcoal/65">{book.description}</p>
              <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-[#ebe7dd] pt-4 text-xs sm:grid-cols-3">
                <Metadata label="Muallif" value={book.author} />
                <Metadata label="Muhaqqiq" value={book.editor} />
                <Metadata label="Penerbit" value={book.publisher} />
                <Metadata label="Jilid" value={`${book.volumeCount} jilid`} />
                <Metadata label="Mazhab / aliran" value={book.school} />
                <Metadata label="Tingkat" value={book.difficulty} />
              </dl>
              <p className="mt-4 text-[10px] text-charcoal/45">Metadata katalog demo · verifikasi edisi dengan penerbit sebelum pembelian.</p>
            </div>
          </div>

          <div className="mt-7">
            <BookContentTabs book={book} content={content} />
          </div>
        </section>

        <PurchasePanel book={book} variants={variants} verifiedPartner={verifiedPartner} />
      </div>
      <ReviewsPanel bookTitle={book.title} />
    </main>
  );
}

function Metadata({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-charcoal/45">{label}</dt>
      <dd className="mt-1 break-words font-semibold text-charcoal/80">{value}</dd>
    </div>
  );
}
