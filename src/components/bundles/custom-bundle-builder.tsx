"use client";

import { useMemo, useState } from "react";
import { ShoppingBag } from "lucide-react";
import { books } from "@/features/catalog/data";
import { WHOLESALE_PRICE_TIERS } from "@/features/commerce/policies";
import { calculateOrderPricing } from "@/lib/pricing-engine";
import { useStore } from "@/providers/store-provider";

const rupiah = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });

export function CustomBundleBuilder() {
  const { addToCart, cartItems } = useStore();
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [classCount, setClassCount] = useState(1);
  const [message, setMessage] = useState("");
  const selected = books.filter((book) => (quantities[book.id] ?? 0) > 0);
  const unitsPerClass = selected.reduce((total, book) => total + quantities[book.id], 0);
  const tierDiscount = [...WHOLESALE_PRICE_TIERS]
    .sort((a, b) => a.minimumUnits - b.minimumUnits)
    .filter((tier) => tier.minimumUnits <= unitsPerClass * classCount)
    .at(-1)?.discountPercent ?? 0;

  const calculation = useMemo(() => {
    if (selected.length === 0) return null;
    return calculateOrderPricing({
      items: [],
      customBundles: [{
        id: "custom-class-bundle",
        title: "Paket kelas pilihan",
        quantity: classCount,
        discountPercent: tierDiscount,
        components: selected.map((book) => ({
          bookId: book.id,
          title: book.title,
          unitPrice: book.price,
          quantityPerBundle: quantities[book.id],
          unitWeightGrams: book.volumeCount * 520
        }))
      }],
      customerPricing: { type: "retail" },
      paymentPlan: { type: "full" }
    });
  }, [classCount, quantities, selected, tierDiscount]);

  function submitBundle() {
    if (selected.length === 0 || !calculation) {
      setMessage("Pilih minimal satu judul dan jumlah eksemplar per kelas.");
      return;
    }
    const lines = selected.map((book) => ({
      bookId: book.id,
      quantity: quantities[book.id] * classCount
    }));
    const exceedsLimit = lines.some(({ bookId, quantity }) => {
      const existing = cartItems.find((item) => item.bookId === bookId && item.variantId === null)?.quantity ?? 0;
      return existing + quantity > 100;
    });
    if (exceedsLimit) {
      setMessage("Maksimal 100 eksemplar per judul dapat disimpan di keranjang.");
      return;
    }
    for (const line of lines) {
      if (!addToCart(line.bookId, undefined, line.quantity)) {
        setMessage("Paket tidak dapat ditambahkan ke keranjang.");
        return;
      }
    }
    setMessage("Paket pilihan berhasil ditambahkan ke keranjang.");
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.4fr_.8fr]">
      <section className="space-y-3">
        {books.map((book) => (
          <div key={book.id} className="flex items-center gap-4 rounded-xl border border-[#ebe7dd] bg-white p-4">
            <input
              id={`bundle-book-${book.id}`}
              type="checkbox"
              checked={(quantities[book.id] ?? 0) > 0}
              onChange={(event) => setQuantities((current) => ({
                ...current,
                [book.id]: event.target.checked ? Math.max(current[book.id] ?? 0, 1) : 0
              }))}
              className="h-4 w-4 accent-emerald"
            />
            <label htmlFor={`bundle-book-${book.id}`} className="min-w-0 flex-1 cursor-pointer">
              <span className="block font-semibold">{book.title}</span>
              <span className="font-arabic block text-right text-sm text-charcoal/60" dir="rtl" lang="ar">{book.arabicTitle}</span>
              <span className="text-xs text-charcoal/55">{rupiah.format(book.price)} · {book.volumeCount} jilid</span>
            </label>
            <label className="text-right text-xs text-charcoal/55">
              <span className="block">Eks. per kelas</span>
              <input
                type="number"
                min={0}
                max={100}
                value={quantities[book.id] ?? 0}
                onChange={(event) => setQuantities((current) => ({
                  ...current,
                  [book.id]: Math.max(0, Math.min(100, Number(event.target.value) || 0))
                }))}
                aria-label={`Jumlah ${book.title} per kelas`}
                className="mt-1 block w-20 rounded-lg border border-[#e7e2d7] px-2 py-1.5 text-sm text-charcoal"
              />
            </label>
          </div>
        ))}
      </section>

      <aside className="h-fit rounded-2xl border border-[#ebe7dd] bg-white p-5 shadow-card">
        <h2 className="text-lg font-bold">Ringkasan paket</h2>
        <label className="mt-4 block text-sm text-charcoal/70">
          Jumlah kelas
          <input type="number" min={1} max={100} value={classCount}
            onChange={(event) => setClassCount(Math.max(1, Math.min(100, Number(event.target.value) || 1)))}
            className="mt-1.5 w-full rounded-lg border border-[#e7e2d7] px-3 py-2" />
        </label>
        <dl className="mt-5 space-y-3 border-t border-[#eee9dd] pt-4 text-sm">
          <div className="flex justify-between"><dt>Judul dipilih</dt><dd>{selected.length}</dd></div>
          <div className="flex justify-between"><dt>Total eksemplar</dt><dd>{calculation?.unitCount ?? 0}</dd></div>
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{rupiah.format(calculation?.subtotal ?? 0)}</dd></div>
          <div className="flex justify-between text-emerald"><dt>Diskon paket</dt><dd>{rupiah.format(calculation?.discountAmount ?? 0)} ({tierDiscount}%)</dd></div>
          <div className="flex justify-between border-t border-[#eee9dd] pt-3 font-bold"><dt>Estimasi total</dt><dd>{rupiah.format(calculation?.total ?? 0)}</dd></div>
        </dl>
        <button type="button" onClick={submitBundle} disabled={!calculation}
          className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald px-4 py-3 text-sm font-semibold text-white disabled:opacity-50">
          <ShoppingBag size={16} /> Masukkan ke keranjang
        </button>
        {message && <p role="status" className="mt-3 text-sm text-emerald">{message}</p>}
        <p className="mt-3 text-xs leading-5 text-charcoal/50">Diskon paket menggunakan satu skema terbaik dan tidak ditumpuk dengan harga mitra/grosir.</p>
      </aside>
    </div>
  );
}
