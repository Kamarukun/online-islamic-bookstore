import { z } from "zod";

const checkoutItemSchema = z.object({
  bookId: z.string().trim().min(1).max(80),
  variantId: z.string().trim().min(1).max(120).optional(),
  quantity: z.number().int().min(1).max(100)
});

export const checkoutRequestSchema = z.object({
  items: z.array(checkoutItemSchema).min(1).max(30),
  recipient: z.object({
    name: z.string().trim().min(2).max(100),
    phone: z.string().trim().regex(/^\+?[0-9]{9,15}$/),
    email: z.email(),
    street: z.string().trim().min(8).max(240),
    city: z.string().trim().min(2).max(80),
    province: z.string().trim().min(2).max(80),
    postalCode: z.string().trim().regex(/^[0-9A-Za-z]{4,10}$/)
  }),
  shippingMethod: z.enum(["regular", "cargo"]),
  distanceKm: z.number().finite().min(0).max(6_000),
  coinsToRedeem: z.number().int().min(0).max(1_000_000),
  paymentPlan: z.enum(["full", "down_payment", "pre_order"]),
  paymentMethod: z.enum(["bank_transfer", "e_wallet", "virtual_account"]),
  academicYear: z.string().regex(/^\d{4}\/\d{4}$/).optional()
}).superRefine((request, context) => {
  const uniqueItems = new Set(
    request.items.map((item) => `${item.bookId}::${item.variantId ?? "standard"}`)
  );
  if (uniqueItems.size !== request.items.length) {
    context.addIssue({
      code: "custom",
      path: ["items"],
      message: "Varian buku yang sama harus digabung menjadi satu baris."
    });
  }

  if (request.paymentPlan === "pre_order" && !request.academicYear) {
    context.addIssue({
      code: "custom",
      path: ["academicYear"],
      message: "Tahun ajaran wajib dipilih untuk pre-order."
    });
  }
});

export type CheckoutRequest = z.infer<typeof checkoutRequestSchema>;

export const checkoutConfirmationSchema = z.object({
  providerLabel: z.literal("[MOCK / SANDBOX] Checkout simulasi"),
  orderId: z.string(),
  academicYear: z.string().nullable(),
  status: z.literal("simulation_only"),
  currency: z.literal("IDR"),
  itemCount: z.number().int().nonnegative(),
  weightGrams: z.number().int().positive(),
  pricing: z.object({
    currency: z.literal("IDR"),
    unitCount: z.number().int().nonnegative(),
    subtotal: z.number().int().nonnegative(),
    discountAmount: z.number().int().nonnegative(),
    discountSource: z.enum(["none", "custom_bundle", "wholesale", "verified_partner"]),
    shippingFee: z.number().int().nonnegative(),
    loyaltyDiscount: z.number().int().nonnegative(),
    total: z.number().int().nonnegative(),
    paymentPlan: z.discriminatedUnion("type", [
      z.object({ type: z.literal("full") }),
      z.object({ type: z.literal("down_payment"), depositPercent: z.number() }),
      z.object({ type: z.literal("pre_order"), depositPercent: z.number() })
    ]),
    amountDueNow: z.number().int().nonnegative(),
    balanceDue: z.number().int().nonnegative()
  }),
  coinBalance: z.number().int().nonnegative(),
  coinsRedeemed: z.object({
    requestedCoins: z.number().int().nonnegative(),
    redeemedCoins: z.number().int().nonnegative(),
    discountAmount: z.number().int().nonnegative(),
    remainingBalance: z.number().int().nonnegative()
  }),
  coinsEarned: z.object({
    eligibleSpend: z.number().int().nonnegative(),
    earnedCoins: z.number().int().nonnegative()
  }),
  reservations: z.array(z.object({
    skuId: z.string(),
    kind: z.enum(["down_payment", "pre_order"]),
    quantity: z.number().int().positive(),
    status: z.literal("reserved"),
    expiresAt: z.string()
  })),
  payment: z.object({
    providerLabel: z.literal("[MOCK / SANDBOX] Pembayaran simulasi"),
    reference: z.string(),
    status: z.literal("pending"),
    amount: z.number().int().positive(),
    message: z.string(),
    isMock: z.literal(true)
  }),
  shipping: z.object({
    providerLabel: z.literal("[MOCK / SANDBOX] Rencana pengiriman"),
    reference: z.string(),
    status: z.literal("not_booked"),
    method: z.enum(["regular", "cargo"]),
    amount: z.number().int().nonnegative(),
    message: z.string(),
    isMock: z.literal(true)
  }),
  notification: z.object({
    providerLabel: z.literal("[MOCK / SANDBOX] Notifikasi simulasi"),
    status: z.literal("not_sent"),
    message: z.string(),
    isMock: z.literal(true)
  }),
  message: z.string()
});

export type CheckoutConfirmation = z.infer<typeof checkoutConfirmationSchema>;
