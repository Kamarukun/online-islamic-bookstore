import type {
  MockNotificationResult,
  NotificationRequest
} from "@/types/commerce";

const providerLabel = "[MOCK / SANDBOX] Notifikasi simulasi" as const;

export class MockNotificationAdapter {
  readonly label = providerLabel;

  async send(request: NotificationRequest): Promise<MockNotificationResult> {
    if (!request.recipient.trim()) throw new TypeError("Penerima notifikasi wajib diisi.");
    if (!request.templateId.trim()) throw new TypeError("ID template notifikasi wajib diisi.");

    return {
      providerLabel,
      status: "not_sent",
      message: "Simulasi saja; email atau WhatsApp tidak dikirim.",
      isMock: true
    };
  }
}
