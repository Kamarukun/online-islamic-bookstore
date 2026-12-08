import type {
  CustomBundle,
  PaymentPlan,
  PricingCalculation,
  PricingCalculationInput,
  WholesalePriceTier
} from "@/types/commerce";

type SubtotalParts = {
  subtotal: number;
  unitCount: number;
  bundleDiscount: number;
};

function assertNonNegativeInteger(value: number, label: string): void {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new RangeError(`${label} harus berupa bilangan bulat non-negatif.`);
  }
}

function assertPercent(value: number, label: string, allowZero = true): void {
  if (!Number.isFinite(value) || value > 100 || value < (allowZero ? 0 : Number.EPSILON)) {
    throw new RangeError(`${label} harus ${allowZero ? "di antara 0" : "lebih dari 0"} dan 100.`);
  }
}

function getBundleSubtotal(bundle: CustomBundle): { subtotal: number; units: number } {
  if (!bundle.id.trim() || !bundle.title.trim()) {
    throw new TypeError("Custom bundle harus memiliki id dan judul.");
  }
  assertNonNegativeInteger(bundle.quantity, "Jumlah bundle");
  if (bundle.quantity < 1) throw new RangeError("Jumlah bundle minimal 1.");
  assertPercent(bundle.discountPercent, "Diskon bundle");
  if (bundle.components.length === 0) {
    throw new RangeError("Custom bundle harus berisi minimal satu buku.");
  }

  const componentSubtotal = bundle.components.reduce((total, component) => {
    if (!component.bookId.trim() || !component.title.trim()) {
      throw new TypeError("Komponen bundle harus memiliki id buku dan judul.");
    }
    assertNonNegativeInteger(component.unitPrice, "Harga komponen bundle");
    assertNonNegativeInteger(component.quantityPerBundle, "Jumlah komponen per bundle");
    assertNonNegativeInteger(component.unitWeightGrams, "Berat komponen bundle");
    if (component.quantityPerBundle < 1) {
      throw new RangeError("Jumlah setiap komponen bundle minimal 1.");
    }
    return total + component.unitPrice * component.quantityPerBundle;
  }, 0);

  const unitsPerBundle = bundle.components.reduce(
    (total, component) => total + component.quantityPerBundle,
    0
  );
  return {
    subtotal: componentSubtotal * bundle.quantity,
    units: unitsPerBundle * bundle.quantity
  };
}

function getSubtotalParts(input: PricingCalculationInput): SubtotalParts {
  if (input.items.length === 0 && (input.customBundles?.length ?? 0) === 0) {
    throw new RangeError("Keranjang tidak boleh kosong.");
  }

  const regular = input.items.reduce(
    (total, item) => {
      if (!item.id.trim() || !item.title.trim()) {
        throw new TypeError("Setiap barang harus memiliki id dan judul.");
      }
      assertNonNegativeInteger(item.unitPrice, "Harga barang");
      assertNonNegativeInteger(item.quantity, "Jumlah barang");
      assertNonNegativeInteger(item.unitWeightGrams, "Berat barang");
      if (item.quantity < 1) throw new RangeError("Jumlah barang minimal 1.");
      return {
        subtotal: total.subtotal + item.unitPrice * item.quantity,
        unitCount: total.unitCount + item.quantity
      };
    },
    { subtotal: 0, unitCount: 0 }
  );

  const bundles = (input.customBundles ?? []).reduce(
    (total, bundle) => {
      const current = getBundleSubtotal(bundle);
      return {
        subtotal: total.subtotal + current.subtotal,
        unitCount: total.unitCount + current.units,
        bundleDiscount:
          total.bundleDiscount +
          Math.floor(current.subtotal * (bundle.discountPercent / 100))
      };
    },
    { subtotal: 0, unitCount: 0, bundleDiscount: 0 }
  );

  const subtotal = regular.subtotal + bundles.subtotal;
  if (!Number.isSafeInteger(subtotal)) {
    throw new RangeError("Subtotal melampaui batas angka yang aman.");
  }
  const unitCount = regular.unitCount + bundles.unitCount;
  if (!Number.isSafeInteger(unitCount)) {
    throw new RangeError("Jumlah barang melampaui batas angka yang aman.");
  }

  return {
    subtotal,
    unitCount,
    bundleDiscount: bundles.bundleDiscount
  };
}

function getWholesaleDiscount(
  tiers: WholesalePriceTier[],
  unitCount: number,
  subtotal: number
): number {
  const sortedTiers = [...tiers].sort((a, b) => a.minimumUnits - b.minimumUnits);
  for (let index = 0; index < sortedTiers.length; index += 1) {
    const tier = sortedTiers[index];
    assertNonNegativeInteger(tier.minimumUnits, "Batas minimum grosir");
    if (tier.minimumUnits < 1) throw new RangeError("Batas minimum grosir minimal 1.");
    assertPercent(tier.discountPercent, "Diskon grosir");
    const previousTier = sortedTiers[index - 1];
    if (previousTier && tier.minimumUnits === previousTier.minimumUnits) {
      throw new RangeError("Setiap tingkat grosir harus memiliki batas minimum yang unik.");
    }
    if (previousTier && tier.discountPercent < previousTier.discountPercent) {
      throw new RangeError("Diskon grosir tidak boleh turun pada tingkat yang lebih tinggi.");
    }
  }

  const selectedTier = sortedTiers
    .filter((tier) => tier.minimumUnits <= unitCount)
    .at(-1);

  return selectedTier ? Math.floor(subtotal * (selectedTier.discountPercent / 100)) : 0;
}

function getPaymentAmounts(total: number, plan: PaymentPlan): { amountDueNow: number; balanceDue: number } {
  if (plan.type === "full") return { amountDueNow: total, balanceDue: 0 };
  assertPercent(plan.depositPercent, "Persentase DP", false);
  const amountDueNow = Math.ceil(total * (plan.depositPercent / 100));
  return { amountDueNow, balanceDue: total - amountDueNow };
}

export function calculateOrderPricing(input: PricingCalculationInput): PricingCalculation {
  const parts = getSubtotalParts(input);
  const shippingFee = input.shippingFee ?? 0;
  const loyaltyDiscount = input.coinDiscount ?? 0;
  assertNonNegativeInteger(shippingFee, "Biaya pengiriman");
  assertNonNegativeInteger(loyaltyDiscount, "Penukaran Koin Ilmu");
  let discountAmount = 0;
  let discountSource: PricingCalculation["discountSource"] = "none";

  switch (input.customerPricing.type) {
    case "wholesale":
      discountAmount = getWholesaleDiscount(
        input.customerPricing.tiers,
        parts.unitCount,
        parts.subtotal
      );
      if (discountAmount > 0) discountSource = "wholesale";
      break;
    case "partner":
      if (!input.customerPricing.verified) {
        throw new Error("Harga mitra hanya dapat dihitung untuk mitra terverifikasi.");
      }
      assertPercent(input.customerPricing.discountPercent, "Diskon mitra");
      discountAmount = Math.floor(parts.subtotal * (input.customerPricing.discountPercent / 100));
      if (discountAmount > 0) discountSource = "verified_partner";
      break;
    case "retail":
      discountAmount = parts.bundleDiscount;
      if (discountAmount > 0) discountSource = "custom_bundle";
      break;
    default:
      throw new TypeError("Skema harga pelanggan tidak dikenali.");
  }

  const totalBeforeCoins = parts.subtotal - discountAmount + shippingFee;
  if (loyaltyDiscount > totalBeforeCoins) {
    throw new RangeError("Penukaran Koin Ilmu tidak boleh melebihi total pesanan.");
  }
  const total = totalBeforeCoins - loyaltyDiscount;
  const paymentAmounts = getPaymentAmounts(total, input.paymentPlan);
  return {
    currency: "IDR",
    unitCount: parts.unitCount,
    subtotal: parts.subtotal,
    discountAmount,
    discountSource,
    shippingFee,
    loyaltyDiscount,
    total,
    paymentPlan: input.paymentPlan,
    ...paymentAmounts
  };
}
