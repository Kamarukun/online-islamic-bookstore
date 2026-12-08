import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { books } from "@/features/catalog/data";
import { getBookVariant } from "@/features/catalog/book-detail-data";
import { checkoutRequestSchema } from "@/features/checkout/schema";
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
import { calculateOrderPricing } from "@/lib/pricing-engine";
import {
  calculateShipmentWeight,
  calculateCoinRedemption,
  calculateCoinsEarned,
  planStockReservation
} from "@/lib/inventory-and-coins";
import { MockNotificationAdapter } from "@/lib/adapters/notification-adapter";
import { MockPaymentAdapter } from "@/lib/adapters/payment-adapter";
import { MockShippingAdapter } from "@/lib/adapters/shipping-adapter";
import { getCurrentVerifiedPartner } from "@/lib/supabase/commerce-identity";
import type { PaymentPlan } from "@/types/commerce";

export async function POST(request: NextRequest) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Body harus berupa JSON yang valid." }, { status: 400 });
  }

  const parsed = checkoutRequestSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Data checkout belum valid.", issues: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const input = parsed.data;
  const resolvedItems = [];
  for (const line of input.items) {
    const book = books.find((candidate) => candidate.id === line.bookId);
    if (!book) {
      return NextResponse.json({ error: `Buku ${line.bookId} tidak ditemukan.` }, { status: 404 });
    }

    const variant = getBookVariant(book, line.variantId);
    if (!variant) {
      return NextResponse.json({ error: `Varian ${line.variantId} tidak tersedia.` }, { status: 404 });
    }
    resolvedItems.push({ book, variant, quantity: line.quantity });
  }

  const verifiedPartner = await getCurrentVerifiedPartner();
  const customerPricing = verifiedPartner
    ? {
        type: "partner" as const,
        verified: true,
        discountPercent: VERIFIED_PARTNER_DISCOUNT_PERCENT
      }
    : { type: "wholesale" as const, tiers: WHOLESALE_PRICE_TIERS };
  const paymentPlan: PaymentPlan =
    input.paymentPlan === "full"
      ? { type: "full" }
      : input.paymentPlan === "down_payment"
        ? { type: "down_payment", depositPercent: DOWN_PAYMENT_PERCENT }
        : { type: "pre_order", depositPercent: PRE_ORDER_DEPOSIT_PERCENT };
  const pricingInput = {
    items: resolvedItems.map(({ book, variant, quantity }) => ({
      id: `${book.id}:${variant.id}`,
      title: book.title,
      unitPrice: variant.price,
      quantity,
      unitWeightGrams: variant.weightGrams
    })),
    customerPricing,
    paymentPlan
  };

  const reservations = [];
  for (const { book, variant, quantity } of resolvedItems) {
    if (input.paymentPlan === "full") {
      if (quantity > variant.stock) {
        return NextResponse.json(
          { error: `${book.title}: stok tersedia hanya ${variant.stock} unit.` },
          { status: 409 }
        );
      }
      continue;
    }

    const now = new Date();
    const expiresAt = new Date(
      now.getTime() + (input.paymentPlan === "pre_order" ? 7 : 1) * 24 * 60 * 60 * 1000
    ).toISOString();
    try {
      reservations.push(
        planStockReservation({
          skuId: variant.id,
          kind: input.paymentPlan,
          quantity,
          onHand: variant.stock,
          preOrderCapacity: variant.preOrderCapacity,
          alreadyReserved: 0,
          now: now.toISOString(),
          expiresAt
        })
      );
    } catch (error) {
      if (error instanceof Error) {
        return NextResponse.json({ error: `${book.title}: ${error.message}` }, { status: 409 });
      }
      throw error;
    }
  }

  const merchandisePricing = calculateOrderPricing(pricingInput);
  const weightGrams = calculateShipmentWeight(
    resolvedItems.map(({ variant, quantity }) => ({
      unitWeightGrams: variant.weightGrams,
      quantity
    }))
  );

  const orderId = `DI-${randomUUID().slice(0, 8).toUpperCase()}`;
  const shippingAdapter = new MockShippingAdapter();
  let shippingPlan;
  try {
    shippingPlan = await shippingAdapter.createShipmentPlan({
      orderId,
      weightGrams,
      distanceKm: input.distanceKm,
      method: input.shippingMethod,
      policy: SHIPPING_RATE_POLICY
    });
  } catch (error) {
    if (error instanceof RangeError || error instanceof TypeError) {
      return NextResponse.json({ error: error.message }, { status: 422 });
    }
    throw error;
  }

  const coinRedemption = calculateCoinRedemption({
    requestedCoins: input.coinsToRedeem,
    balance: MOCK_COIN_BALANCE,
    orderTotal: merchandisePricing.total,
    policy: COIN_REDEMPTION_POLICY
  });
  const finalPricing = calculateOrderPricing({
    ...pricingInput,
    shippingFee: shippingPlan.amount,
    coinDiscount: coinRedemption.discountAmount
  });
  const coinsEarned = calculateCoinsEarned(
    Math.max(0, finalPricing.subtotal - finalPricing.discountAmount),
    COIN_EARNING_POLICY
  );

  const payment = await new MockPaymentAdapter().createPayment({
    orderId,
    amount: finalPricing.amountDueNow,
    paymentType: input.paymentPlan === "full" ? "full" : "deposit",
    method: input.paymentMethod
  });
  const notification = await new MockNotificationAdapter().send({
    channel: "email",
    recipient: input.recipient.email,
    templateId: "checkout-simulation-confirmation",
    variables: {
      orderId,
      total: String(finalPricing.total),
      academicYear: input.academicYear ?? ""
    }
  });

  return NextResponse.json({
    providerLabel: "[MOCK / SANDBOX] Checkout simulasi",
    orderId,
    academicYear: input.academicYear ?? null,
    status: "simulation_only",
    currency: finalPricing.currency,
    itemCount: finalPricing.unitCount,
    weightGrams,
    pricing: finalPricing,
    coinBalance: MOCK_COIN_BALANCE,
    coinsRedeemed: coinRedemption,
    coinsEarned,
    reservations,
    payment,
    shipping: shippingPlan,
    notification,
    message:
      "Simulasi selesai. Tidak ada pesanan tersimpan, pembayaran diproses, email dikirim, atau ekspedisi dibooking."
  });
}
