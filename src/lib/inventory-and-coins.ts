import type {
  CoinEarning,
  CoinEarningPolicy,
  CoinRedemption,
  CoinRedemptionPolicy,
  ShippingEstimate,
  ShippingRatePolicy,
  StockReservationPlan,
  StockReservationRequest
} from "@/types/commerce";

function assertSafeInteger(value: number, label: string, minimum = 0): void {
  if (!Number.isSafeInteger(value) || value < minimum) {
    throw new RangeError(`${label} harus berupa bilangan bulat minimal ${minimum}.`);
  }
}

function assertPercent(value: number, label: string): void {
  if (!Number.isFinite(value) || value < 0 || value > 100) {
    throw new RangeError(`${label} harus di antara 0 dan 100.`);
  }
}

export function calculateShipmentWeight(
  items: Array<{ quantity: number; unitWeightGrams: number }>
): number {
  const totalWeight = items.reduce((total, item) => {
    assertSafeInteger(item.quantity, "Jumlah kiriman", 1);
    assertSafeInteger(item.unitWeightGrams, "Berat satuan", 1);
    return total + item.quantity * item.unitWeightGrams;
  }, 0);
  if (!Number.isSafeInteger(totalWeight)) {
    throw new RangeError("Berat kiriman melampaui batas angka yang aman.");
  }
  return totalWeight;
}

export function planStockReservation(
  request: StockReservationRequest
): StockReservationPlan {
  if (!request.skuId.trim()) throw new TypeError("SKU wajib diisi.");
  if (request.kind !== "down_payment" && request.kind !== "pre_order") {
    throw new TypeError("Reservasi stok hanya tersedia untuk DP atau pre-order.");
  }
  assertSafeInteger(request.quantity, "Jumlah reservasi", 1);
  assertSafeInteger(request.onHand, "Stok tersedia");
  assertSafeInteger(request.alreadyReserved, "Jumlah stok yang sudah direservasi");
  if (request.preOrderCapacity !== undefined) {
    assertSafeInteger(request.preOrderCapacity, "Kapasitas pre-order");
  }

  const reservableStock =
    request.kind === "pre_order" && request.preOrderCapacity !== undefined
      ? request.preOrderCapacity
      : request.onHand;
  const available = reservableStock - request.alreadyReserved;
  if (request.alreadyReserved > reservableStock || request.quantity > available) {
    throw new Error(`Stok tidak mencukupi. Tersedia untuk dipesan: ${Math.max(available, 0)}.`);
  }

  const expiresAt = Date.parse(request.expiresAt);
  const now = Date.parse(request.now ?? new Date().toISOString());
  if (!Number.isFinite(expiresAt) || !Number.isFinite(now) || expiresAt <= now) {
    throw new RangeError("Waktu kedaluwarsa reservasi harus valid dan berada di masa depan.");
  }

  return {
    skuId: request.skuId,
    kind: request.kind,
    quantity: request.quantity,
    status: "reserved",
    expiresAt: new Date(expiresAt).toISOString()
  };
}

export function calculateCoinsEarned(
  eligibleSpend: number,
  policy: CoinEarningPolicy
): CoinEarning {
  assertSafeInteger(eligibleSpend, "Belanja yang memenuhi syarat");
  assertSafeInteger(policy.rupiahPerCoin, "Nilai belanja per Koin Ilmu", 1);
  return {
    eligibleSpend,
    earnedCoins: Math.floor(eligibleSpend / policy.rupiahPerCoin)
  };
}

export function calculateCoinRedemption(input: {
  requestedCoins: number;
  balance: number;
  orderTotal: number;
  policy: CoinRedemptionPolicy;
}): CoinRedemption {
  assertSafeInteger(input.requestedCoins, "Koin yang diminta");
  assertSafeInteger(input.balance, "Saldo Koin Ilmu");
  assertSafeInteger(input.orderTotal, "Total pesanan");
  assertSafeInteger(input.policy.rupiahPerCoin, "Nilai rupiah per koin", 1);
  assertPercent(input.policy.maxOrderPercent, "Batas penukaran Koin Ilmu");

  const maxDiscount = Math.floor(input.orderTotal * (input.policy.maxOrderPercent / 100));
  const maxCoinsForOrder = Math.floor(maxDiscount / input.policy.rupiahPerCoin);
  const redeemedCoins = Math.min(input.requestedCoins, input.balance, maxCoinsForOrder);
  return {
    requestedCoins: input.requestedCoins,
    redeemedCoins,
    discountAmount: redeemedCoins * input.policy.rupiahPerCoin,
    remainingBalance: input.balance - redeemedCoins
  };
}

export function estimateShipping(input: {
  weightGrams: number;
  distanceKm: number;
  method?: "regular" | "cargo";
  policy: ShippingRatePolicy;
}): ShippingEstimate {
  assertSafeInteger(input.weightGrams, "Berat kiriman", 1);
  if (!Number.isFinite(input.distanceKm) || input.distanceKm < 0) {
    throw new RangeError("Jarak kirim harus berupa angka non-negatif.");
  }

  const policy = input.policy;
  assertSafeInteger(policy.regularMaximumWeightGrams, "Batas berat reguler", 1);
  assertSafeInteger(policy.regularBaseFee, "Biaya dasar reguler");
  assertSafeInteger(policy.regularFeePerStartedKilogram, "Tarif per kilogram reguler");
  assertSafeInteger(policy.cargoBaseFee, "Biaya dasar kargo");
  assertSafeInteger(policy.cargoFeePerStartedKilogram, "Tarif per kilogram kargo");
  assertSafeInteger(policy.feePerKilometer, "Tarif per kilometer");

  const method =
    input.method ?? (input.weightGrams > policy.regularMaximumWeightGrams ? "cargo" : "regular");
  if (method === "regular" && input.weightGrams > policy.regularMaximumWeightGrams) {
    throw new RangeError("Berat kiriman melebihi batas layanan reguler; pilih kargo berat.");
  }
  const startedKilograms = Math.ceil(input.weightGrams / 1000);
  const baseFee = method === "regular" ? policy.regularBaseFee : policy.cargoBaseFee;
  const perKilogram =
    method === "regular"
      ? policy.regularFeePerStartedKilogram
      : policy.cargoFeePerStartedKilogram;
  const amount = Math.ceil(
    baseFee + startedKilograms * perKilogram + input.distanceKm * policy.feePerKilometer
  );

  if (!Number.isSafeInteger(amount)) {
    throw new RangeError("Estimasi ongkir melampaui batas angka yang aman.");
  }

  return {
    method,
    weightGrams: input.weightGrams,
    distanceKm: input.distanceKm,
    amount,
    isEstimate: true
  };
}
