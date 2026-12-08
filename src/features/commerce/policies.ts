import type {
  CoinEarningPolicy,
  CoinRedemptionPolicy,
  ShippingRatePolicy,
  WholesalePriceTier
} from "@/types/commerce";

export const WHOLESALE_PRICE_TIERS: WholesalePriceTier[] = [
  { minimumUnits: 5, discountPercent: 5 },
  { minimumUnits: 10, discountPercent: 10 },
  { minimumUnits: 20, discountPercent: 15 }
];

export const VERIFIED_PARTNER_DISCOUNT_PERCENT = 15;

export const COIN_EARNING_POLICY: CoinEarningPolicy = {
  rupiahPerCoin: 10_000
};

export const COIN_REDEMPTION_POLICY: CoinRedemptionPolicy = {
  rupiahPerCoin: 1_000,
  maxOrderPercent: 20
};

export const SHIPPING_RATE_POLICY: ShippingRatePolicy = {
  regularMaximumWeightGrams: 5_000,
  regularBaseFee: 8_000,
  regularFeePerStartedKilogram: 2_000,
  cargoBaseFee: 20_000,
  cargoFeePerStartedKilogram: 1_500,
  feePerKilometer: 100
};

export const MOCK_COIN_BALANCE = 250;
export const DOWN_PAYMENT_PERCENT = 30;
export const PRE_ORDER_DEPOSIT_PERCENT = 20;
