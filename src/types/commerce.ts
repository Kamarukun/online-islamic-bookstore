export type PaymentPlan =
  | { type: "full" }
  | { type: "down_payment"; depositPercent: number }
  | { type: "pre_order"; depositPercent: number };

export type CommerceItem = {
  id: string;
  title: string;
  unitPrice: number;
  quantity: number;
  unitWeightGrams: number;
};

export type CustomBundleComponent = {
  bookId: string;
  title: string;
  unitPrice: number;
  quantityPerBundle: number;
  unitWeightGrams: number;
};

export type CustomBundle = {
  id: string;
  title: string;
  quantity: number;
  discountPercent: number;
  components: CustomBundleComponent[];
};

export type WholesalePriceTier = {
  minimumUnits: number;
  discountPercent: number;
};

export type CustomerPricing =
  | { type: "retail" }
  | { type: "wholesale"; tiers: WholesalePriceTier[] }
  | { type: "partner"; verified: boolean; discountPercent: number };

export type PricingCalculationInput = {
  items: CommerceItem[];
  customBundles?: CustomBundle[];
  customerPricing: CustomerPricing;
  paymentPlan: PaymentPlan;
  shippingFee?: number;
  coinDiscount?: number;
};

export type PricingCalculation = {
  currency: "IDR";
  unitCount: number;
  subtotal: number;
  discountAmount: number;
  discountSource: "none" | "custom_bundle" | "wholesale" | "verified_partner";
  shippingFee: number;
  loyaltyDiscount: number;
  total: number;
  paymentPlan: PaymentPlan;
  amountDueNow: number;
  balanceDue: number;
};

export type StockReservationKind = "down_payment" | "pre_order";

export type StockReservationRequest = {
  skuId: string;
  kind: StockReservationKind;
  quantity: number;
  onHand: number;
  preOrderCapacity?: number;
  alreadyReserved: number;
  expiresAt: string;
  now?: string;
};

export type StockReservationPlan = {
  skuId: string;
  kind: StockReservationKind;
  quantity: number;
  status: "reserved";
  expiresAt: string;
};

export type CoinEarningPolicy = {
  rupiahPerCoin: number;
};

export type CoinEarning = {
  eligibleSpend: number;
  earnedCoins: number;
};

export type CoinRedemptionPolicy = {
  rupiahPerCoin: number;
  maxOrderPercent: number;
};

export type CoinRedemption = {
  requestedCoins: number;
  redeemedCoins: number;
  discountAmount: number;
  remainingBalance: number;
};

export type ShippingRatePolicy = {
  regularMaximumWeightGrams: number;
  regularBaseFee: number;
  regularFeePerStartedKilogram: number;
  cargoBaseFee: number;
  cargoFeePerStartedKilogram: number;
  feePerKilometer: number;
};

export type ShippingMethod = "regular" | "cargo";

export type ShippingEstimate = {
  method: ShippingMethod;
  weightGrams: number;
  distanceKm: number;
  amount: number;
  isEstimate: true;
};

export type PaymentRequest = {
  orderId: string;
  amount: number;
  paymentType: "full" | "deposit" | "settlement";
  method: "bank_transfer" | "e_wallet" | "virtual_account";
};

export type MockPaymentResult = {
  providerLabel: "[MOCK / SANDBOX] Pembayaran simulasi";
  reference: string;
  status: "pending";
  amount: number;
  message: string;
  isMock: true;
};

export type NotificationRequest = {
  channel: "email" | "whatsapp";
  recipient: string;
  templateId: string;
  variables?: Record<string, string>;
};

export type MockNotificationResult = {
  providerLabel: "[MOCK / SANDBOX] Notifikasi simulasi";
  status: "not_sent";
  message: string;
  isMock: true;
};

export type MockShippingQuote = ShippingEstimate & {
  providerLabel: "[MOCK / SANDBOX] Estimasi ekspedisi";
  status: "estimated";
};

export type MockShipmentPlan = {
  providerLabel: "[MOCK / SANDBOX] Rencana pengiriman";
  reference: string;
  status: "not_booked";
  method: ShippingMethod;
  amount: number;
  message: string;
  isMock: true;
};
