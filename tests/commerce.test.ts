import assert from "node:assert/strict";
import test from "node:test";
import { calculateOrderPricing } from "../src/lib/pricing-engine";
import {
  calculateShipmentWeight,
  calculateCoinRedemption,
  calculateCoinsEarned,
  estimateShipping,
  planStockReservation
} from "../src/lib/inventory-and-coins";
import { MockPaymentAdapter } from "../src/lib/adapters/payment-adapter";
import { MockNotificationAdapter } from "../src/lib/adapters/notification-adapter";
import { MockShippingAdapter } from "../src/lib/adapters/shipping-adapter";
import type { PricingCalculationInput, ShippingRatePolicy } from "../src/types/commerce";

const baseInput: PricingCalculationInput = {
  items: [{ id: "book-1", title: "Kitab contoh", unitPrice: 100_000, quantity: 3, unitWeightGrams: 500 }],
  customerPricing: {
    type: "wholesale",
    tiers: [
      { minimumUnits: 5, discountPercent: 10 },
      { minimumUnits: 3, discountPercent: 5 }
    ]
  },
  paymentPlan: { type: "down_payment", depositPercent: 30 }
};

const shippingPolicy: ShippingRatePolicy = {
  regularMaximumWeightGrams: 5_000,
  regularBaseFee: 8_000,
  regularFeePerStartedKilogram: 2_000,
  cargoBaseFee: 20_000,
  cargoFeePerStartedKilogram: 1_500,
  feePerKilometer: 100
};

test("menghitung diskon grosir dan DP dari harga setelah diskon", () => {
  const result = calculateOrderPricing(baseInput);
  assert.equal(result.discountAmount, 15_000);
  assert.equal(result.discountSource, "wholesale");
  assert.equal(result.total, 285_000);
  assert.equal(result.amountDueNow, 85_500);
  assert.equal(result.balanceDue, 199_500);
});

test("harga mitra hanya berlaku untuk mitra terverifikasi", () => {
  assert.throws(
    () => calculateOrderPricing({
      ...baseInput,
      customerPricing: { type: "partner", verified: false, discountPercent: 20 }
    }),
    /terverifikasi/
  );
  const result = calculateOrderPricing({
    ...baseInput,
    customerPricing: { type: "partner", verified: true, discountPercent: 20 },
    paymentPlan: { type: "full" }
  });
  assert.equal(result.total, 240_000);
  assert.equal(result.balanceDue, 0);
});

test("diskon custom bundle tidak ditumpuk dengan diskon grosir", () => {
  const result = calculateOrderPricing({
    items: [],
    customBundles: [{
      id: "bundle-1",
      title: "Paket belajar",
      quantity: 1,
      discountPercent: 10,
      components: [
        { bookId: "a", title: "Buku A", unitPrice: 100_000, quantityPerBundle: 2, unitWeightGrams: 300 }
      ]
    }],
    customerPricing: {
      type: "wholesale",
      tiers: [{ minimumUnits: 2, discountPercent: 15 }]
    },
    paymentPlan: { type: "pre_order", depositPercent: 25 }
  });
  assert.equal(result.subtotal, 200_000);
  assert.equal(result.discountAmount, 30_000);
  assert.equal(result.discountSource, "wholesale");
  assert.equal(result.amountDueNow, 42_500);
});

test("custom bundle ritel menerapkan diskon bundle dan pembayaran full", () => {
  const result = calculateOrderPricing({
    items: [],
    customBundles: [{
      id: "bundle-2",
      title: "Paket dasar",
      quantity: 1,
      discountPercent: 10,
      components: [
        { bookId: "a", title: "Buku A", unitPrice: 100_000, quantityPerBundle: 1, unitWeightGrams: 300 },
        { bookId: "b", title: "Buku B", unitPrice: 50_000, quantityPerBundle: 1, unitWeightGrams: 200 }
      ]
    }],
    customerPricing: { type: "retail" },
    paymentPlan: { type: "full" }
  });
  assert.equal(result.subtotal, 150_000);
  assert.equal(result.discountAmount, 15_000);
  assert.equal(result.discountSource, "custom_bundle");
  assert.equal(result.amountDueNow, 135_000);
  assert.equal(result.balanceDue, 0);
});

test("ongkir dan penukaran koin ikut dihitung sebelum menentukan tagihan awal", () => {
  const result = calculateOrderPricing({
    ...baseInput,
    shippingFee: 5_000,
    coinDiscount: 10_000
  });
  assert.equal(result.shippingFee, 5_000);
  assert.equal(result.loyaltyDiscount, 10_000);
  assert.equal(result.total, 280_000);
  assert.equal(result.amountDueNow, 84_000);
});

test("reservasi DP menolak permintaan melebihi stok yang belum direservasi", () => {
  const reservation = planStockReservation({
    skuId: "book-1",
    kind: "down_payment",
    quantity: 2,
    onHand: 5,
    alreadyReserved: 2,
    expiresAt: "2026-12-08T12:00:00.000Z",
    now: "2026-12-07T12:00:00.000Z"
  });
  assert.equal(reservation.status, "reserved");
  assert.equal(reservation.quantity, 2);
  assert.throws(
    () => planStockReservation({
      skuId: "book-1",
      kind: "pre_order",
      quantity: 4,
      onHand: 5,
      alreadyReserved: 2,
      expiresAt: "2026-12-08T12:00:00.000Z",
      now: "2026-12-07T12:00:00.000Z"
    }),
    /Stok tidak mencukupi/
  );
  const preorder = planStockReservation({
    skuId: "future-book",
    kind: "pre_order",
    quantity: 3,
    onHand: 0,
    preOrderCapacity: 8,
    alreadyReserved: 1,
    expiresAt: "2026-12-08T12:00:00.000Z",
    now: "2026-12-07T12:00:00.000Z"
  });
  assert.equal(preorder.kind, "pre_order");
});

test("Koin Ilmu memakai pembulatan ke bawah dan batas saldo/persentase", () => {
  assert.equal(calculateCoinsEarned(25_999, { rupiahPerCoin: 10_000 }).earnedCoins, 2);
  assert.deepEqual(
    calculateCoinRedemption({
      requestedCoins: 100,
      balance: 50,
      orderTotal: 100_000,
      policy: { rupiahPerCoin: 1_000, maxOrderPercent: 20 }
    }),
    { requestedCoins: 100, redeemedCoins: 20, discountAmount: 20_000, remainingBalance: 30 }
  );
});

test("estimasi ongkir memilih reguler atau kargo menurut batas berat", () => {
  assert.equal(calculateShipmentWeight([
    { quantity: 2, unitWeightGrams: 520 },
    { quantity: 1, unitWeightGrams: 300 }
  ]), 1_340);
  assert.equal(estimateShipping({ weightGrams: 5_000, distanceKm: 10, policy: shippingPolicy }).method, "regular");
  assert.equal(estimateShipping({ weightGrams: 5_001, distanceKm: 10, policy: shippingPolicy }).method, "cargo");
});

test("adapter diberi label mock dan tidak mengaku transaksi terkirim/terbayar", async () => {
  const payment = await new MockPaymentAdapter().createPayment({
    orderId: "order-1",
    amount: 10_000,
    paymentType: "deposit",
    method: "virtual_account"
  });
  const notification = await new MockNotificationAdapter().send({
    channel: "email",
    recipient: "buyer@example.test",
    templateId: "order-created"
  });
  const shipping = await new MockShippingAdapter().quote(
    { weightGrams: 1_000, distanceKm: 10 },
    shippingPolicy
  );
  const shipmentPlan = await new MockShippingAdapter().createShipmentPlan({
    orderId: "order-1",
    weightGrams: 1_000,
    distanceKm: 10,
    method: "regular",
    policy: shippingPolicy
  });

  assert.match(payment.providerLabel, /^\[MOCK \/ SANDBOX\]/);
  assert.equal(payment.status, "pending");
  assert.match(notification.providerLabel, /^\[MOCK \/ SANDBOX\]/);
  assert.equal(notification.status, "not_sent");
  assert.match(shipping.providerLabel, /^\[MOCK \/ SANDBOX\]/);
  assert.equal(shipping.status, "estimated");
  assert.match(shipmentPlan.providerLabel, /^\[MOCK \/ SANDBOX\]/);
  assert.equal(shipmentPlan.status, "not_booked");
});
