"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AlertCircle, Minus, Plus, ShoppingBag, Trash2, Truck } from "lucide-react";
import { books } from "@/features/catalog/data";
import { getBookVariant } from "@/features/catalog/book-detail-data";
import {
  checkoutConfirmationSchema,
  checkoutRequestSchema
} from "@/features/checkout/schema";
import type { CheckoutConfirmation } from "@/features/checkout/schema";
import {
  COIN_EARNING_POLICY,
  COIN_REDEMPTION_POLICY,
  DOWN_PAYMENT_PERCENT,
  MOCK_COIN_BALANCE,
  PRE_ORDER_DEPOSIT_PERCENT,
  SHIPPING_RATE_POLICY,
  VERIFIED_PARTNER_DISCOUNT_PERCENT,
  WHOLESALE_PRICE_TIERS
} from "@/features/commerce/policies";
import {
  calculateShipmentWeight,
  calculateCoinRedemption,
  calculateCoinsEarned,
  estimateShipping
} from "@/lib/inventory-and-coins";
import { calculateOrderPricing } from "@/lib/pricing-engine";
import { useStore } from "@/providers/store-provider";
import type { PaymentPlan, ShippingMethod } from "@/types/commerce";
import { ConfirmationSummary } from "@/components/checkout/confirmation-summary";

const currency = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0
});

type PlanType = "full" | "down_payment" | "pre_order";

type Recipient = {
  name: string;
  phone: string;
  email: string;
  street: string;
  city: string;
  province: string;
  postalCode: string;
};

const initialRecipient: Recipient = {
  name: "",
  phone: "",
  email: "",
  street: "",
  city: "",
  province: "",
  postalCode: ""
};

function paymentPlan(type: PlanType): PaymentPlan {
  if (type === "full") return { type: "full" };
  if (type === "down_payment") {
    return { type: "down_payment", depositPercent: DOWN_PAYMENT_PERCENT };
  }
  return { type: "pre_order", depositPercent: PRE_ORDER_DEPOSIT_PERCENT };
}

function Field({
  label,
  name,
  value,
  onChange,
  type = "text",
  autoComplete,
  required = true,
  pattern,
  inputMode
}: {
  label: string;
  name: keyof Recipient;
  value: string;
  onChange: (name: keyof Recipient, value: string) => void;
  type?: string;
  autoComplete?: string;
  required?: boolean;
  pattern?: string;
  inputMode?: "text" | "numeric" | "tel" | "email";
}) {
  return (
    <label className="block text-xs font-semibold">
      {label}
      <input
        name={name}
        type={type}
        autoComplete={autoComplete}
        inputMode={inputMode}
        pattern={pattern}
        required={required}
        maxLength={name === "street" ? 240 : 100}
        value={value}
        onChange={(event) => onChange(name, event.target.value)}
        className="mt-1.5 w-full rounded-lg border border-[#e7e2d7] bg-white px-3 py-2.5 text-sm font-normal outline-none focus:border-emerald"
      />
    </label>
  );
}

export function CheckoutPage({ verifiedPartner }: { verifiedPartner: boolean }) {
  const {
    cartItems,
    cartReady,
    cartStorageError,
    updateCartItem,
    removeCartItem,
    clearCart
  } = useStore();
  const [recipient, setRecipient] = useState(initialRecipient);
  const [shippingMethod, setShippingMethod] = useState<ShippingMethod>("regular");
  const [distanceKm, setDistanceKm] = useState(100);
  const [coinsToRedeem, setCoinsToRedeem] = useState(0);
  const [planType, setPlanType] = useState<PlanType>("full");
  const [academicYear, setAcademicYear] = useState("2026/2027");
  const [paymentMethod, setPaymentMethod] = useState("virtual_account");
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<CheckoutConfirmation | null>(null);

  const cartLines = useMemo(
    () =>
      cartItems.flatMap((line) => {
        const book = books.find((candidate) => candidate.id === line.bookId);
        const variant = book ? getBookVariant(book, line.variantId ?? undefined) : undefined;
        return book && variant ? [{ ...line, book, variant }] : [];
      }),
    [cartItems]
  );
  const hasInvalidCartItems = cartLines.length !== cartItems.length;
  const totalWeightGrams = calculateShipmentWeight(
    cartLines.map((line) => ({
      unitWeightGrams: line.variant.weightGrams,
      quantity: line.quantity
    }))
  );
  const requiresCargo = totalWeightGrams > SHIPPING_RATE_POLICY.regularMaximumWeightGrams;
  const effectiveShippingMethod = requiresCargo ? "cargo" : shippingMethod;

  useEffect(() => {
    if (requiresCargo) setShippingMethod("cargo");
  }, [requiresCargo]);

  const pricingInputs = cartLines.map((line) => ({
    id: `${line.book.id}:${line.variant.id}`,
    title: line.book.title,
    unitPrice: line.variant.price,
    quantity: line.quantity,
    unitWeightGrams: line.variant.weightGrams
  }));
  const customerPricing = verifiedPartner
    ? {
        type: "partner" as const,
        verified: true,
        discountPercent: VERIFIED_PARTNER_DISCOUNT_PERCENT
      }
    : { type: "wholesale" as const, tiers: WHOLESALE_PRICE_TIERS };
  const plan = paymentPlan(planType);

  const preview = useMemo(() => {
    if (pricingInputs.length === 0 || hasInvalidCartItems) return null;
    const merchandise = calculateOrderPricing({
      items: pricingInputs,
      customerPricing,
      paymentPlan: plan
    });
    const shipping = estimateShipping({
      weightGrams: Math.max(1, totalWeightGrams),
      distanceKm,
      method: effectiveShippingMethod,
      policy: SHIPPING_RATE_POLICY
    });
    const redemption = calculateCoinRedemption({
      requestedCoins: coinsToRedeem,
      balance: MOCK_COIN_BALANCE,
      orderTotal: merchandise.total,
      policy: COIN_REDEMPTION_POLICY
    });
    const pricing = calculateOrderPricing({
      items: pricingInputs,
      customerPricing,
      paymentPlan: plan,
      shippingFee: shipping.amount,
      coinDiscount: redemption.discountAmount
    });
    const coinsEarned = calculateCoinsEarned(
      Math.max(0, pricing.subtotal - pricing.discountAmount),
      COIN_EARNING_POLICY
    );
    return { merchandise, shipping, redemption, pricing, coinsEarned };
  }, [
    coinsToRedeem,
    customerPricing,
    distanceKm,
    effectiveShippingMethod,
    hasInvalidCartItems,
    plan,
    pricingInputs,
    totalWeightGrams
  ]);

  function setRecipientField(name: keyof Recipient, value: string) {
    setRecipient((current) => ({ ...current, [name]: value }));
  }

  async function submitCheckout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    if (hasInvalidCartItems || cartLines.length === 0) {
      setFormError("Keranjang kosong atau berisi item yang tidak dikenali. Periksa kembali katalog.");
      return;
    }

    const requestBody = {
      items: cartLines.map(({ book, variant, quantity }) => ({
        bookId: book.id,
        variantId: variant.id,
        quantity
      })),
      recipient,
      shippingMethod: effectiveShippingMethod,
      distanceKm,
      coinsToRedeem,
      paymentPlan: planType,
      paymentMethod,
      ...(planType === "pre_order" ? { academicYear } : {})
    };
    const parsed = checkoutRequestSchema.safeParse(requestBody);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      setFormError(issue ? `${issue.path.join(".")}: ${issue.message}` : "Periksa kembali data checkout.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(parsed.data)
      });
      const result = await response.json();
      if (!response.ok) {
        setFormError(typeof result.error === "string" ? result.error : "Checkout tidak dapat disimulasikan.");
        return;
      }
      const validatedResult = checkoutConfirmationSchema.safeParse(result);
      if (!validatedResult.success) {
        setFormError("Respons checkout tidak sesuai format. Keranjang tetap tersimpan.");
        return;
      }
      setConfirmation(validatedResult.data);
      clearCart();
    } catch (error) {
      setFormError(
        error instanceof Error ? `Tidak dapat menghubungi layanan checkout: ${error.message}` : "Layanan checkout tidak tersedia."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmation) return <ConfirmationSummary result={confirmation} />;

  if (!cartReady) {
    return <main className="mx-auto max-w-7xl px-4 py-16 text-center text-sm text-charcoal/55">Memuat keranjang...</main>;
  }

  if (cartItems.length === 0 || hasInvalidCartItems) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <section className="rounded-2xl border border-dashed border-[#d9d3c6] bg-white px-6 py-14 text-center">
          <ShoppingBag className="mx-auto text-emerald/50" size={36} />
          <h1 className="mt-4 text-xl font-bold">{hasInvalidCartItems ? "Item keranjang perlu diperiksa" : "Keranjang Anda kosong"}</h1>
          <p className="mt-2 text-sm text-charcoal/55">
            {hasInvalidCartItems ? "Ada item lokal yang tidak lagi tersedia di katalog fixture." : "Pilih buku dari katalog untuk memulai checkout."}
          </p>
          {cartStorageError && <p role="status" className="mt-3 text-xs text-[#8b5a1d]">{cartStorageError}</p>}
          {hasInvalidCartItems && (
            <button type="button" onClick={clearCart} className="mt-4 mr-2 rounded-lg border border-[#e7e2d7] px-4 py-2.5 text-sm font-semibold">Kosongkan keranjang</button>
          )}
          <Link href="/katalog" className="mt-5 inline-flex rounded-lg bg-emerald px-5 py-3 text-sm font-semibold text-white">Jelajahi katalog</Link>
        </section>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-7">
        <div className="flex items-center gap-2 text-xs text-charcoal/50"><Link href="/katalog" className="hover:text-emerald">Katalog</Link><span>/</span><span className="text-emerald">Checkout</span></div>
        <p className="mt-4 text-xs font-semibold uppercase tracking-[.16em] text-gold">Checkout simulasi</p>
        <h1 className="mt-1 text-2xl font-bold">Alamat, pengiriman & pembayaran</h1>
        <p className="mt-2 text-sm text-charcoal/55">Isi data penerima dan tinjau total. Belum ada pembayaran atau booking ekspedisi sungguhan.</p>
      </div>

      {cartStorageError && <p role="status" className="mb-5 rounded-lg bg-cream px-4 py-3 text-sm text-[#77591f]">{cartStorageError}</p>}
      {formError && (
        <div role="alert" className="mb-5 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          <AlertCircle size={17} className="mt-0.5 shrink-0" />{formError}
        </div>
      )}

      <form onSubmit={submitCheckout} className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_370px]">
        <div className="space-y-5">
          <section className="rounded-2xl border border-[#ebe7dd] bg-white p-5 sm:p-6">
            <h2 className="text-base font-bold">Data penerima</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Nama penerima" name="name" autoComplete="name" value={recipient.name} onChange={setRecipientField} />
              <Field label="Nomor telepon" name="phone" type="tel" inputMode="tel" autoComplete="tel" pattern="^\+?[0-9]{9,15}$" value={recipient.phone} onChange={setRecipientField} />
              <div className="sm:col-span-2"><Field label="Email konfirmasi (simulasi)" name="email" type="email" inputMode="email" autoComplete="email" value={recipient.email} onChange={setRecipientField} /></div>
              <div className="sm:col-span-2"><Field label="Alamat lengkap" name="street" autoComplete="street-address" value={recipient.street} onChange={setRecipientField} /></div>
              <Field label="Kota / kabupaten" name="city" autoComplete="address-level2" value={recipient.city} onChange={setRecipientField} />
              <Field label="Provinsi" name="province" autoComplete="address-level1" value={recipient.province} onChange={setRecipientField} />
              <Field label="Kode pos" name="postalCode" autoComplete="postal-code" inputMode="numeric" pattern="^[0-9A-Za-z]{4,10}$" value={recipient.postalCode} onChange={setRecipientField} />
            </div>
          </section>

          <section className="rounded-2xl border border-[#ebe7dd] bg-white p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-bold">Metode pengiriman</h2>
                <p className="mt-1 text-xs text-charcoal/55">Estimasi mock dari berat {totalWeightGrams.toLocaleString("id-ID")} gram.</p>
              </div>
              <Truck size={19} className="text-emerald" />
            </div>
            <label className="mt-4 block max-w-xs text-xs font-semibold">
              Jarak estimasi dari pusat distribusi (km)
              <input
                type="number"
                min="0"
                max="6000"
                step="1"
                value={distanceKm}
                onChange={(event) => setDistanceKm(Math.max(0, Number(event.target.value) || 0))}
                className="mt-1.5 w-full rounded-lg border border-[#e7e2d7] px-3 py-2.5 text-sm font-normal outline-none focus:border-emerald"
              />
            </label>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {([
                ["regular", "Reguler"],
                ["cargo", "Kargo berat"]
              ] as const).map(([method, label]) => {
                let quote: number | null = null;
                let quoteError = "";
                try {
                  quote = estimateShipping({
                    weightGrams: Math.max(totalWeightGrams, 1),
                    distanceKm,
                    method,
                    policy: SHIPPING_RATE_POLICY
                  }).amount;
                } catch (error) {
                  quoteError = error instanceof Error ? error.message : "Estimasi tidak tersedia.";
                }
                const disabled = Boolean(quoteError);
                return (
                  <label key={method} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 ${effectiveShippingMethod === method ? "border-emerald bg-emerald/5" : "border-[#ebe7dd]"} ${disabled ? "cursor-not-allowed opacity-45" : ""}`}>
                    <input type="radio" name="shipping-method" value={method} checked={effectiveShippingMethod === method} disabled={disabled} onChange={() => setShippingMethod(method)} className="mt-0.5 accent-[#145A45]" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold">{label}</span>
                      <span className="mt-1 block text-xs text-charcoal/55">{quoteError || (quote === null ? "" : currency.format(quote))}</span>
                      {method === "cargo" && <span className="mt-1 block text-[10px] text-charcoal/45">Estimasi saja, tidak mengikat tarif ekspedisi.</span>}
                    </span>
                  </label>
                );
              })}
            </div>
          </section>

          <section className="rounded-2xl border border-[#ebe7dd] bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-bold">Koin Ilmu</h2>
                <p className="mt-1 text-xs text-charcoal/55">Saldo simulasi: {MOCK_COIN_BALANCE} koin · batas tukar maksimal 20% nilai barang.</p>
              </div>
              <span className="rounded-full bg-cream px-3 py-1 text-xs font-semibold text-[#77591f]">Demo</span>
            </div>
            <label className="mt-4 block max-w-xs text-xs font-semibold">
              Koin yang ingin ditukar
              <input type="number" min="0" max={MOCK_COIN_BALANCE} step="1" value={coinsToRedeem} onChange={(event) => setCoinsToRedeem(Math.max(0, Number(event.target.value) || 0))} className="mt-1.5 w-full rounded-lg border border-[#e7e2d7] px-3 py-2.5 text-sm font-normal outline-none focus:border-emerald" />
            </label>
            <p className="mt-2 text-xs text-emerald">
              {preview
                ? `Potongan simulasi ${currency.format(preview.redemption.discountAmount)} · koin terpakai ${preview.redemption.redeemedCoins}`
                : "Masukkan jumlah koin untuk melihat potongan."}
            </p>
          </section>

          <section className="rounded-2xl border border-[#ebe7dd] bg-white p-5 sm:p-6">
            <h2 className="text-base font-bold">Skema pembayaran</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {([
                ["full", "Lunas", "Bayar total simulasi"],
                ["down_payment", "Uang muka / DP", `DP ${DOWN_PAYMENT_PERCENT}%`],
                ["pre_order", "Pre-order", `DP ${PRE_ORDER_DEPOSIT_PERCENT}%`]
              ] as const).map(([value, label, description]) => (
                <label key={value} className={`cursor-pointer rounded-xl border p-4 ${planType === value ? "border-emerald bg-emerald/5" : "border-[#ebe7dd]"}`}>
                  <input type="radio" name="payment-plan" value={value} checked={planType === value} onChange={() => setPlanType(value)} className="accent-[#145A45]" />
                  <span className="mt-2 block text-sm font-semibold">{label}</span>
                  <span className="mt-1 block text-xs text-charcoal/55">{description}</span>
                </label>
              ))}
            </div>
            {planType === "pre_order" && (
              <label className="mt-4 block max-w-xs text-xs font-semibold">
                Tahun ajaran
                <select value={academicYear} onChange={(event) => setAcademicYear(event.target.value)} className="mt-1.5 w-full rounded-lg border border-[#e7e2d7] bg-white px-3 py-2.5 text-sm font-normal">
                  <option value="2026/2027">2026/2027</option>
                  <option value="2027/2028">2027/2028</option>
                </select>
              </label>
            )}
            <label className="mt-4 block max-w-sm text-xs font-semibold">
              Metode pembayaran simulasi
              <select value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value)} className="mt-1.5 w-full rounded-lg border border-[#e7e2d7] bg-white px-3 py-2.5 text-sm font-normal">
                <option value="virtual_account">Virtual account</option>
                <option value="bank_transfer">Transfer bank</option>
                <option value="e_wallet">E-wallet</option>
              </select>
            </label>
            <p className="mt-3 rounded-lg bg-cream px-3 py-2 text-xs leading-5 text-[#77591f]">[MOCK / SANDBOX] Metode ini hanya simulasi, bukan instruksi pembayaran nyata.</p>
          </section>
        </div>

        <aside className="h-fit space-y-4 lg:sticky lg:top-24">
          <section className="rounded-2xl border border-[#ebe7dd] bg-white p-5">
            <h2 className="flex items-center gap-2 font-bold"><ShoppingBag size={17} className="text-emerald" /> Keranjang ({cartItems.length})</h2>
            <div className="mt-4 space-y-4">
              {cartLines.map((line) => (
                <article key={`${line.bookId}:${line.variant.id}`} className="border-b border-[#f0ede6] pb-4 last:border-0 last:pb-0">
                  <div className="flex justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="line-clamp-2 text-sm font-semibold">{line.book.title}</h3>
                      <p className="mt-1 text-[11px] text-charcoal/55">{line.variant.paper} · {line.variant.coverType}</p>
                      <p className="mt-1 text-xs font-semibold text-emerald">{currency.format(line.variant.price)}</p>
                    </div>
                    <button type="button" onClick={() => removeCartItem(line.bookId, line.variantId)} aria-label={`Hapus ${line.book.title}`} className="h-fit rounded p-1 text-charcoal/45 hover:bg-red-50 hover:text-red-700"><Trash2 size={15} /></button>
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <button type="button" onClick={() => line.quantity > 1 && updateCartItem(line.bookId, line.variantId, line.quantity - 1)} disabled={line.quantity <= 1} aria-label={`Kurangi jumlah ${line.book.title}`} className="grid h-8 w-8 place-items-center rounded-lg border border-[#e7e2d7] disabled:opacity-40"><Minus size={14} /></button>
                    <input
                      type="number"
                      min="1"
                      max="100"
                      aria-label={`Jumlah ${line.book.title}`}
                      value={line.quantity}
                      onChange={(event) => updateCartItem(line.bookId, line.variantId, Math.max(1, Math.min(100, Number(event.target.value) || 1)))}
                      className="h-8 w-14 rounded-lg border border-[#e7e2d7] text-center text-sm"
                    />
                    <button type="button" onClick={() => updateCartItem(line.bookId, line.variantId, Math.min(100, line.quantity + 1))} disabled={line.quantity >= 100} aria-label={`Tambah jumlah ${line.book.title}`} className="grid h-8 w-8 place-items-center rounded-lg border border-[#e7e2d7] disabled:opacity-40"><Plus size={14} /></button>
                    <span className="ml-auto text-xs text-charcoal/55">{line.quantity} unit</span>
                  </div>
                </article>
              ))}
            </div>
            <Link href="/katalog" className="mt-4 inline-block text-xs font-semibold text-emerald hover:underline">+ Tambah buku lain</Link>
          </section>

          <section className="rounded-2xl border border-emerald/15 bg-emerald p-5 text-white">
            <p className="text-xs font-semibold uppercase tracking-[.12em] text-[#e1c98e]">Ringkasan simulasi</p>
            <p className="mt-1 text-[11px] text-white/65">{verifiedPartner ? "Harga mitra terverifikasi" : "Harga grosir otomatis bila memenuhi jumlah"}</p>
            {preview ? (
              <div className="mt-4 space-y-2.5 text-sm">
                <Summary label="Subtotal" value={currency.format(preview.pricing.subtotal)} />
                {preview.pricing.discountAmount > 0 && <Summary label="Diskon" value={`−${currency.format(preview.pricing.discountAmount)}`} />}
                <Summary label="Ongkir mock" value={currency.format(preview.pricing.shippingFee)} />
                {preview.pricing.loyaltyDiscount > 0 && <Summary label="Penukaran koin" value={`−${currency.format(preview.pricing.loyaltyDiscount)}`} />}
                <div className="border-t border-white/20 pt-3">
                  <Summary label="Total" value={currency.format(preview.pricing.total)} strong />
                  <div className="mt-2 flex justify-between gap-3 text-[#e1c98e]"><span>Tagihan awal</span><strong>{currency.format(preview.pricing.amountDueNow)}</strong></div>
                  {preview.pricing.balanceDue > 0 && <div className="mt-1 flex justify-between gap-3 text-xs text-white/60"><span>Sisa pelunasan</span><span>{currency.format(preview.pricing.balanceDue)}</span></div>}
                </div>
                <p className="pt-1 text-xs text-white/75">Estimasi perolehan: +{preview.coinsEarned.earnedCoins} Koin Ilmu</p>
              </div>
            ) : <p className="mt-4 text-sm text-white/70">Periksa isi keranjang untuk menghitung total.</p>}
            <button type="submit" disabled={submitting || !preview || hasInvalidCartItems} className="mt-5 min-h-11 w-full rounded-lg bg-[#c6a15b] px-4 py-3 text-sm font-bold text-charcoal hover:bg-[#d4b674] disabled:cursor-not-allowed disabled:opacity-50">
              {submitting ? "Menjalankan simulasi..." : "Buat simulasi pesanan"}
            </button>
            <p className="mt-3 text-center text-[10px] leading-5 text-white/55">Tidak ada transaksi eksternal atau pesanan nyata yang dibuat.</p>
          </section>
        </aside>
      </form>
    </main>
  );
}

function Summary({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={`flex justify-between gap-3 ${strong ? "text-base font-bold" : "text-white/75"}`}>
      <span>{label}</span><span className={strong ? "text-white" : ""}>{value}</span>
    </div>
  );
}
