"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, ShoppingBag, Star } from "lucide-react";
import type { Book } from "@/features/catalog/types";
import { useStore } from "@/providers/store-provider";

const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0
});

export function BookCard({ book, list = false }: { book: Book; list?: boolean }) {
  const { addToCart } = useStore();
  const [added, setAdded] = useState(false);
  const [feedback, setFeedback] = useState("");

  function handleAdd() {
    if (book.stock < 1) return;
    if (!addToCart(book.id)) {
      setAdded(false);
      setFeedback("Maksimal 100 unit buku per baris keranjang.");
      return;
    }
    setFeedback("");
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  }

  return (
    <article className={`group overflow-hidden rounded-2xl border border-[#ebe7dd] bg-white shadow-card transition hover:-translate-y-0.5 hover:shadow-lg ${list ? "flex" : ""}`}>
      <div
        className={`book-cover-pattern relative flex shrink-0 items-center justify-center overflow-hidden ${list ? "h-48 w-36 sm:h-52 sm:w-40" : "aspect-[4/5] w-full"}`}
        style={{ backgroundColor: book.coverColor }}
      >
        {book.originalPrice && (
          <span className="absolute left-3 top-3 rounded-full bg-[#f7ead1] px-2.5 py-1 text-[10px] font-bold text-[#77591f]">
            Hemat {Math.round((1 - book.price / book.originalPrice) * 100)}%
          </span>
        )}
        <div className="mx-4 flex h-[82%] w-[82%] flex-col items-center justify-center border border-white/30 px-2 text-center text-[#fffaf0]">
          <span className="font-arabic text-[clamp(1.25rem,3vw,2rem)] leading-relaxed" dir="rtl" lang="ar">
            {book.arabicTitle}
          </span>
          <span className="my-2 h-px w-8 bg-gold" />
          <span className="text-[9px] font-semibold uppercase tracking-[.16em] opacity-90">{book.title}</span>
          <span className="absolute bottom-5 text-[8px] uppercase tracking-[.18em] text-white/65">{book.publisher}</span>
        </div>
        <div className="absolute bottom-3 right-3 rounded-full bg-white/90 p-1.5 text-gold" aria-label="Buku pilihan pembaca">
          <Star size={13} fill="currentColor" />
        </div>
      </div>

      <div className={`flex min-w-0 flex-1 flex-col p-4 ${list ? "sm:p-5" : ""}`}>
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="rounded-full bg-emerald/10 px-2.5 py-1 text-[10px] font-semibold text-emerald">{book.category}</span>
          <span className={`text-[11px] ${book.stock ? "text-emerald" : "text-[#9b5b43]"}`}>
            {book.stock ? `Stok ${book.stock}` : "Stok habis"}
          </span>
        </div>
        <h3 className="line-clamp-2 text-[15px] font-bold leading-snug text-charcoal">
          <Link href={`/books/${book.slug}`} className="hover:text-emerald">{book.title}</Link>
        </h3>
        <p className="font-arabic mt-1 line-clamp-1 text-right text-base text-charcoal/70" dir="rtl" lang="ar">{book.arabicTitle}</p>
        <p className="mt-2 line-clamp-1 text-xs text-charcoal/65">Muallif: {book.author}</p>
        <p className="mt-1 line-clamp-1 text-xs text-charcoal/55">Muhaqqiq: {book.editor}</p>
        <p className="mt-1 line-clamp-1 text-xs text-charcoal/55">{book.publisher} · {book.volumeCount} jilid · {book.coverType}</p>

        <div className="mt-auto flex items-end justify-between gap-2 pt-4">
          <div>
            {book.originalPrice && <p className="text-[11px] text-charcoal/40 line-through">{rupiah.format(book.originalPrice)}</p>}
            <p className="text-sm font-bold text-emerald">{rupiah.format(book.price)}</p>
          </div>
          <button
            type="button"
            onClick={handleAdd}
            disabled={!book.stock}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-emerald px-3 text-xs font-semibold text-white transition hover:bg-emerald-dark disabled:cursor-not-allowed disabled:bg-charcoal/20"
            aria-label={book.stock ? `Tambah ${book.title} ke keranjang` : `${book.title} sedang habis`}
          >
            {added ? <Check size={14} /> : <ShoppingBag size={14} />}
            <span>{added ? "Ditambahkan" : "Keranjang"}</span>
          </button>
        </div>
        {feedback && <p role="status" className="mt-2 text-[10px] text-[#8b5a1d]">{feedback}</p>}
      </div>
    </article>
  );
}
