"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Bookmark, Check, ShoppingBag } from "lucide-react";
import type { Book } from "@/features/catalog/types";
import type { BookVariant } from "@/features/catalog/book-detail-data";
import {
  COIN_EARNING_POLICY,
  DOWN_PAYMENT_PERCENT,
  PRE_ORDER_DEPOSIT_PERCENT,
  VERIFIED_PARTNER_DISCOUNT_PERCENT,
  WHOLESALE_PRICE_TIERS
} from "@/features/commerce/policies";
import { calculateCoinsEarned, planStockReservation } from "@/lib/inventory-and-coins";
import { calculateOrderPricing } from "@/lib/pricing-engine";
import { useStore } from "@/providers/store-provider";

const currency = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0
});

type PlanType = "full" | "down_payment" | "pre_order";

function getPlan(type: PlanType) {
  if (type === "full") return { type: "full" as const };
  if (type === "down_payment") {
    return { type: "down_payment" as const, depositPercent: DOWN_PAYMENT_PERCENT };
  }
  return { type: "pre_order" as const, depositPercent: PRE_ORDER_DEPOSIT_PERCENT };
}

export function PurchasePanel({
  book,
  variants,
  verifiedPartner
}: {
  book: Book;
  variants: BookVariant[];
  verifiedPartner: boolean;
}) {
  const { addToCart } = useStore();
  const [variantId, setVariantId] = useState(variants[0]?.id ?? "");
  const [quantity, setQuantity] = useState(1);
  const [planType, setPlanType] = useState<PlanType>("full");
  const [saved, setSaved] = useState(false);
  const [feedback, setFeedback] = useState("");
  const variant = variants.find((candidate) => candidate.id === variantId) ?? variants[0];
  if (!variant) throw new Error(`Varian untuk ${book.title} tidak ditemukan.`);

  useEffect(() => {
    try {
      const current: unknown = JSON.parse(
        window.localStorage.getItem("darul-ilmi-wishlist-v1") ?? "[]"
      );
      setSaved(Array.isArray(current) && current.includes(book.id));
    } catch {
      setFeedback("Wishlist tersimpan tidak dapat dibaca.");
    }
  }, [book.id]);

  const customerPricing = verifiedPartner
    ? {
        type: "partner" as const,
        verified: true,
        discountPercent: VERIFIED_PARTNER_DISCOUNT_PERCENT
      }
    : { type: "wholesale" as const, tiers: WHOLESALE_PRICE_TIERS };
  const paymentPlan = getPlan(planType);

  const pricing = useMemo(
    () =>
      calculateOrderPricing({
        items: [{
          id: variant.id,
          title: book.title,
          unitPrice: variant.price,
          quantity,
          unitWeightGrams: variant.weightGrams
        }],
        customerPricing,
        paymentPlan
      }),
    [book.title, customerPricing, paymentPlan, quantity, variant]
  );
  const coinsEarned = calculateCoinsEarned(
    Math.max(0, pricing.subtotal - pricing.discountAmount),
    COIN_EARNING_POLICY
  );

  const availabilityError = useMemo(() => {
    if (planType === "full") {
      return quantity > variant.stock ? `Stok saat ini hanya ${variant.stock} unit.` : "";
    }

    const now = new Date();
    try {
      planStockReservation({
        skuId: variant.id,
        kind: planType,
        quantity,
        onHand: variant.stock,
        preOrderCapacity: variant.preOrderCapacity,
        alreadyReserved: 0,
        now: now.toISOString(),
        expiresAt: new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString()
      });
      return "";
    } catch (error) {
      return error instanceof Error ? error.message : "Stok tidak dapat direservasi.";
    }
  }, [planType, quantity, variant]);

  function toggleWishlist() {
    setFeedback("");
    try {
      const current: unknown = JSON.parse(
        window.localStorage.getItem("darul-ilmi-wishlist-v1") ?? "[]"
      );
      const wishlist = Array.isArray(current)
        ? current.filter((value): value is string => typeof value === "string")
        : [];
      const next = saved
        ? wishlist.filter((id) => id !== book.id)
        : [...new Set([...wishlist, book.id])];
      window.localStorage.setItem("darul-ilmi-wishlist-v1", JSON.stringify(next));
      setSaved(!saved);
      setFeedback(saved ? "Dihapus dari wishlist lokal." : "Disimpan ke wishlist lokal.");
    } catch {
      setFeedback("Wishlist tidak dapat disimpan di browser ini.");
    }
  }

  function handleAddToCart() {
    if (availabilityError) return;
    if (!addToCart(book.id, variant.id, quantity)) {
      setFeedback("Maksimal 100 unit per varian dalam satu keranjang.");
      return;
    }
    setFeedback(`${quantity} unit ditambahkan ke keranjang.`);
  }

  return (
    <aside className="h-fit rounded-2xl border border-[#e9e4d9] bg-white p-5 shadow-card lg:sticky lg:top-24">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[.13em] text-gold">Harga & ketersediaan</p>
          <p className="mt-1 text-[11px] text-charcoal/55">
            {verifiedPartner ? "Profil mitra terverifikasi" : "Harga pelanggan · tier grosir otomatis"}
          </p>
        </div>
        <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${variant.stock > 0 ? "bg-emerald/10 text-emerald" : "bg-cream text-[#77591f]"}`}>
          {variant.stock > 0 ? `${variant.stock} tersedia` : "Pre-order"}
        </span>
      </div>

      <label className="mt-5 block text-xs font-semibold">
        Pilih varian cetak
        <select
          value={variant.id}
          onChange={(event) => setVariantId(event.target.value)}
          className="mt-1.5 w-full rounded-lg border border-[#e7e2d7] bg-white px-3 py-2.5 text-sm font-normal outline-none focus:border-emerald"
          aria-label="Pilih jenis kertas dan sampul"
        >
          {variants.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label} · {option.paper} · {option.coverType} · {currency.format(option.price)}
            </option>
          ))}
        </select>
      </label>
      <div className="mt-2 flex flex-wrap gap-2 text-[11px] text-charcoal/55">
        <span className="rounded-full bg-paper px-2.5 py-1">Kertas: {variant.paper}</span>
        <span className="rounded-full bg-paper px-2.5 py-1">Sampul: {variant.coverType}</span>
        <span className="rounded-full bg-paper px-2.5 py-1">Berat: {variant.weightGrams} g</span>
      </div>
      <p className="mt-2 text-[10px] leading-5 text-charcoal/50">
        {planType === "down_payment"
          ? "Reservasi DP menggunakan stok tersedia; simulasi tidak mengunci inventaris."
          : planType === "pre_order"
            ? `Kapasitas pre-order demo: ${variant.preOrderCapacity} unit; bukan alokasi stok produksi nyata.`
            : "Checkout lunas memerlukan stok tersedia saat pesanan diproses."}
        {" "}Varian alternatif merupakan data fixture.
      </p>

      <div className="mt-5">
        <label htmlFor="book-quantity" className="text-xs font-semibold">Jumlah</label>
        <div className="mt-1.5 flex items-center gap-3">
          <input
            id="book-quantity"
            type="number"
            min="1"
            max={variant.preOrderCapacity}
            step="1"
            inputMode="numeric"
            value={quantity}
            onChange={(event) => setQuantity(Math.max(1, Math.min(variant.preOrderCapacity, Number(event.target.value) || 1)))}
            className="w-24 rounded-lg border border-[#e7e2d7] px-3 py-2 text-sm outline-none focus:border-emerald"
          />
          <span className="text-xs text-charcoal/50">Harga grosir diterapkan otomatis sesuai jumlah.</span>
        </div>
      </div>

      <fieldset className="mt-5 space-y-2">
        <legend className="text-xs font-semibold">Skema pembayaran</legend>
        {([
          ["full", "Lunas", "Bayar total sekarang"],
          ["down_payment", "Uang muka / DP", `Bayar ${DOWN_PAYMENT_PERCENT}% sekarang`],
          ["pre_order", "Pre-order", `DP ${PRE_ORDER_DEPOSIT_PERCENT}% · tahun ajaran dipilih di checkout`]
        ] as const).map(([value, label, description]) => (
          <label key={value} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 ${planType === value ? "border-emerald bg-emerald/5" : "border-[#ebe7dd]"}`}>
            <input
              type="radio"
              name="book-payment-plan"
              value={value}
              checked={planType === value}
              onChange={() => setPlanType(value)}
              className="mt-0.5 accent-[#145A45]"
            />
            <span>
              <span className="block text-xs font-semibold">{label}</span>
              <span className="mt-0.5 block text-[11px] text-charcoal/55">{description}</span>
            </span>
          </label>
        ))}
      </fieldset>

      <div className="mt-5 space-y-2 border-t border-[#eeeae2] pt-4 text-sm">
        <div className="flex justify-between gap-2 text-charcoal/65"><span>Subtotal</span><span>{currency.format(pricing.subtotal)}</span></div>
        {pricing.discountAmount > 0 && (
          <div className="flex justify-between gap-2 text-emerald">
            <span>{pricing.discountSource === "verified_partner" ? "Diskon mitra" : "Diskon grosir"}</span>
            <span>−{currency.format(pricing.discountAmount)}</span>
          </div>
        )}
        <div className="flex justify-between gap-2 font-semibold"><span>Tagihan awal</span><span>{currency.format(pricing.amountDueNow)}</span></div>
        {pricing.balanceDue > 0 && <div className="flex justify-between gap-2 text-xs text-charcoal/55"><span>Sisa pelunasan</span><span>{currency.format(pricing.balanceDue)}</span></div>}
        <div className="flex justify-between gap-2 text-xs text-gold"><span>Estimasi Koin Ilmu</span><span>+{coinsEarned.earnedCoins} koin</span></div>
      </div>

      {availabilityError && <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-800">{availabilityError}</p>}
      {feedback && <p role="status" className="mt-3 text-xs text-emerald">{feedback}</p>}
      <button
        type="button"
        onClick={handleAddToCart}
        disabled={Boolean(availabilityError)}
        className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-emerald px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-dark disabled:cursor-not-allowed disabled:opacity-45"
      >
        <ShoppingBag size={17} /> Tambah ke Keranjang
      </button>
      <div className="mt-2 flex gap-2">
        <button type="button" onClick={toggleWishlist} className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-lg border border-[#e7e2d7] text-xs font-semibold text-charcoal/70 hover:border-gold hover:text-charcoal">
          {saved ? <Check size={15} /> : <Bookmark size={15} />}
          {saved ? "Tersimpan" : "Simpan ke Wishlist"}
        </button>
        <Link href="/checkout" className="inline-flex min-h-10 items-center justify-center rounded-lg border border-[#e7e2d7] px-3 text-xs font-semibold text-emerald hover:bg-cream">Checkout</Link>
      </div>
      <p className="mt-3 text-[10px] leading-5 text-charcoal/45">
        Harga dan reservasi pada tahap ini simulasi katalog. Skema pembayaran akhir dipilih untuk seluruh keranjang saat checkout.
      </p>
    </aside>
  );
}
