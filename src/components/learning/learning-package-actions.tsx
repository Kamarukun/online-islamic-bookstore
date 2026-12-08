"use client";

import { useState } from "react";
import { ShoppingBag } from "lucide-react";
import { useStore } from "@/providers/store-provider";
import type { LearningBook } from "@/features/learning/data";

export function LearningPackageActions({
  books,
  packageLabel,
  singleBookOnly = false
}: {
  books: LearningBook[];
  packageLabel: string;
  singleBookOnly?: boolean;
}) {
  const { addToCart, cartItems } = useStore();
  const [packageCount, setPackageCount] = useState(1);
  const [message, setMessage] = useState("");

  function addItems(items: Array<{ book: LearningBook; quantity: number }>) {
    const consolidated = new Map<string, number>();
    for (const { book, quantity } of items) {
      consolidated.set(book.cartBookId, (consolidated.get(book.cartBookId) ?? 0) + quantity);
    }
    const exceedsLimit = [...consolidated.entries()].some(([bookId, quantity]) => {
      const current = cartItems.find((item) => item.bookId === bookId && item.variantId === null)?.quantity ?? 0;
      return current + quantity > 100;
    });
    if (exceedsLimit) {
      setMessage("Jumlah paket melampaui batas 100 eksemplar per judul di keranjang.");
      return;
    }

    for (const [bookId, quantity] of consolidated) {
      if (!addToCart(bookId, undefined, quantity)) {
        setMessage("Paket tidak dapat ditambahkan; periksa batas jumlah keranjang.");
        return;
      }
    }
    setMessage(`${packageLabel} berhasil ditambahkan ke keranjang.`);
  }

  return (
    <div className="space-y-3">
      {!singleBookOnly && (
        <label className="flex items-center gap-3 text-sm text-charcoal/70">
          Jumlah paket
          <input
            type="number"
            min={1}
            max={100}
            value={packageCount}
            onChange={(event) => setPackageCount(Math.max(1, Math.min(100, Number(event.target.value) || 1)))}
            className="w-20 rounded-lg border border-[#e7e2d7] px-2 py-1.5"
          />
        </label>
      )}
      <div className="flex flex-wrap gap-2">
        {!singleBookOnly && (
          <button
            type="button"
            onClick={() => addItems(books.map((book) => ({ book, quantity: book.quantity * packageCount })))}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-dark"
          >
            <ShoppingBag size={16} /> Tambahkan seluruh paket
          </button>
        )}
        {singleBookOnly && books.length > 0 && (
          <button type="button" onClick={() => addItems([{ book: books[0], quantity: books[0].quantity }])}
            className="inline-flex items-center gap-2 rounded-lg border border-emerald px-3 py-2 text-sm font-semibold text-emerald hover:bg-cream">
            <ShoppingBag size={15} /> Tambahkan kitab
          </button>
        )}
      </div>
      {message && <p role="status" className="text-sm text-emerald">{message}</p>}
    </div>
  );
}
