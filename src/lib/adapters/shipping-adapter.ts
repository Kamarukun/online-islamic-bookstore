import type {
  MockShippingQuote,
  MockShipmentPlan,
  ShippingMethod,
  ShippingRatePolicy
} from "@/types/commerce";
import { estimateShipping } from "@/lib/inventory-and-coins";

const providerLabel = "[MOCK / SANDBOX] Estimasi ekspedisi" as const;

export class MockShippingAdapter {
  readonly label = providerLabel;
  private sequence = 0;

  async quote(
    input: {
      weightGrams: number;
      distanceKm: number;
      method?: ShippingMethod;
    },
    policy: ShippingRatePolicy
  ): Promise<MockShippingQuote> {
    return {
      ...estimateShipping({ ...input, policy }),
      providerLabel,
      status: "estimated"
    };
  }

  async createShipmentPlan(input: {
    orderId: string;
    weightGrams: number;
    distanceKm: number;
    method: ShippingMethod;
    policy: ShippingRatePolicy;
  }): Promise<MockShipmentPlan> {
    if (!input.orderId.trim()) throw new TypeError("ID pesanan wajib diisi.");
    const quote = await this.quote(
      { weightGrams: input.weightGrams, distanceKm: input.distanceKm, method: input.method },
      input.policy
    );
    this.sequence += 1;
    return {
      providerLabel: "[MOCK / SANDBOX] Rencana pengiriman",
      reference: `mock-shipment-${input.orderId}-${this.sequence}`,
      status: "not_booked",
      method: quote.method,
      amount: quote.amount,
      message: "Rencana/resi simulasi saja; tidak ada booking ke ekspedisi.",
      isMock: true
    };
  }
}
