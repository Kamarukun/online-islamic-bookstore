import type { MockPaymentResult, PaymentRequest } from "@/types/commerce";

const providerLabel = "[MOCK / SANDBOX] Pembayaran simulasi" as const;
const message = "Simulasi saja; pembayaran eksternal tidak dibuat atau diproses." as const;

export class MockPaymentAdapter {
  readonly label = providerLabel;
  private sequence = 0;

  async createPayment(request: PaymentRequest): Promise<MockPaymentResult> {
    if (!request.orderId.trim()) throw new TypeError("ID pesanan wajib diisi.");
    if (!Number.isSafeInteger(request.amount) || request.amount < 1) {
      throw new RangeError("Nominal pembayaran harus bilangan bulat positif.");
    }

    this.sequence += 1;
    return {
      providerLabel,
      reference: `mock-payment-${request.orderId}-${this.sequence}`,
      status: "pending",
      amount: request.amount,
      message,
      isMock: true
    };
  }
}
