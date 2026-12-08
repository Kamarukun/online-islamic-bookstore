"use client";

import Link from "next/link";
import { BadgeCheck, BookOpen, Truck } from "lucide-react";
import type {
  CheckoutConfirmation
} from "@/features/checkout/schema";

const currency = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0
});

export function ConfirmationSummary({ result }: { result: CheckoutConfirmation }) {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <section className="rounded-2xl border border-[#e7dfce] bg-white p-6 shadow-card sm:p-9">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald/10 text-emerald">
          <BadgeCheck size={30} />
        </div>
        <p className="mt-4 text-center text-xs font-bold uppercase tracking-[.16em] text-gold">{result.providerLabel}</p>
        <h1 className="mt-2 text-center text-2xl font-bold">Simulasi checkout selesai</h1>
        <p className="mx-auto mt-3 max-w-xl text-center text-sm leading-6 text-charcoal/60">{result.message}</p>

        <div className="mt-7 rounded-xl bg-paper p-4">
          <div className="flex flex-wrap justify-between gap-2 text-sm">
            <span className="text-charcoal/55">Referensi simulasi</span>
            <strong>{result.orderId}</strong>
          </div>
          <div className="mt-3 flex flex-wrap justify-between gap-2 text-sm">
            <span className="text-charcoal/55">Status pembayaran mock</span>
            <strong className="text-gold">{result.payment.status} · belum dibayar</strong>
          </div>
          <div className="mt-3 flex flex-wrap justify-between gap-2 text-sm">
            <span className="text-charcoal/55">Skema</span>
            <strong>{paymentPlanLabel(result.pricing.paymentPlan.type)}</strong>
          </div>
          {result.academicYear && (
            <div className="mt-3 flex flex-wrap justify-between gap-2 text-sm">
              <span className="text-charcoal/55">Tahun ajaran</span>
              <strong>{result.academicYear}</strong>
            </div>
          )}
        </div>

        <div className="mt-6 space-y-3">
          <SummaryRow label="Subtotal buku" value={currency.format(result.pricing.subtotal)} />
          {result.pricing.discountAmount > 0 && (
            <SummaryRow label="Diskon harga" value={`−${currency.format(result.pricing.discountAmount)}`} />
          )}
          <SummaryRow label="Estimasi ongkir" value={currency.format(result.pricing.shippingFee)} />
          {result.pricing.loyaltyDiscount > 0 && (
            <SummaryRow label="Penukaran Koin Ilmu" value={`−${currency.format(result.pricing.loyaltyDiscount)}`} />
          )}
          <div className="border-t border-[#eeeae2] pt-3">
            <SummaryRow label="Total simulasi" value={currency.format(result.pricing.total)} strong />
            <div className="mt-2 flex justify-between gap-3 text-sm text-emerald">
              <span>Tagihan awal</span><strong>{currency.format(result.pricing.amountDueNow)}</strong>
            </div>
            {result.pricing.balanceDue > 0 && (
              <div className="mt-2 flex justify-between gap-3 text-xs text-charcoal/55">
                <span>Sisa pelunasan</span><span>{currency.format(result.pricing.balanceDue)}</span>
              </div>
            )}
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <article className="rounded-xl border border-[#ebe7dd] p-4">
            <div className="flex items-center gap-2 text-sm font-bold"><BookOpen size={16} className="text-emerald" /> Koin Ilmu</div>
            <p className="mt-2 text-xs text-charcoal/60">Saldo demo: {result.coinBalance} · ditukar: {result.coinsRedeemed.redeemedCoins} · estimasi baru: +{result.coinsEarned.earnedCoins}</p>
          </article>
          <article className="rounded-xl border border-[#ebe7dd] p-4">
            <div className="flex items-center gap-2 text-sm font-bold"><Truck size={16} className="text-emerald" /> Rencana pengiriman mock</div>
            <p className="mt-2 break-all text-xs text-charcoal/60">{result.shipping.reference}</p>
            <p className="mt-1 text-xs text-charcoal/60">{result.shipping.method === "cargo" ? "Kargo berat" : "Reguler"} · {result.shipping.status}</p>
          </article>
        </div>

        <details className="mt-5 rounded-xl border border-[#ebe7dd] p-4">
          <summary className="cursor-pointer text-sm font-semibold">Rincian adapter simulasi</summary>
          <ul className="mt-3 space-y-2 text-xs text-charcoal/65">
            <li>{result.payment.providerLabel}: {result.payment.message}</li>
            <li>{result.shipping.providerLabel}: {result.shipping.message}</li>
            <li>{result.notification.providerLabel}: {result.notification.message}</li>
            {result.reservations.map((reservation) => (
              <li key={reservation.skuId}>
                Reservasi {reservation.kind}: {reservation.quantity} unit · berlaku hingga {new Date(reservation.expiresAt).toLocaleString("id-ID")}
              </li>
            ))}
          </ul>
        </details>

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/katalog" className="rounded-lg bg-emerald px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-dark">Kembali ke katalog</Link>
          <Link href="/" className="rounded-lg border border-[#e7e2d7] px-5 py-3 text-sm font-semibold hover:bg-cream">Beranda</Link>
        </div>
      </section>
    </main>
  );
}

function SummaryRow({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={`flex justify-between gap-3 text-sm ${strong ? "font-bold" : "text-charcoal/65"}`}>
      <span>{label}</span><span className={strong ? "text-charcoal" : ""}>{value}</span>
    </div>
  );
}

function paymentPlanLabel(type: "full" | "down_payment" | "pre_order") {
  if (type === "down_payment") return "Uang muka / DP";
  if (type === "pre_order") return "Pre-order";
  return "Lunas";
}
