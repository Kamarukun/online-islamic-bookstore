import { books } from "@/features/catalog/data";

export const MOCK_DATA_LABEL = "[MOCK DATA]";

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(amount);
}

export const dashboardKpis = [
  { label: "Omzet bulan ini", value: "Rp 184,6 jt", change: "+12,8%", note: "dibanding bulan lalu" },
  { label: "Pesanan aktif", value: "126", change: "+8,2%", note: "42 menunggu pengiriman" },
  { label: "DP tertunda", value: "Rp 26,4 jt", change: "18 tagihan", note: "perlu tindak lanjut" },
  { label: "Koin Ilmu beredar", value: "3.842.600", change: "+6,1%", note: "saldo pelanggan" }
];

export const monthlyRevenue = [
  { month: "Jan", amount: 49 },
  { month: "Feb", amount: 58 },
  { month: "Mar", amount: 53 },
  { month: "Apr", amount: 71 },
  { month: "Mei", amount: 64 },
  { month: "Jun", amount: 84 }
];

export const catalogFixtures = books;

export const financeFixtures = [
  { id: "PAY-2408", customer: "Ahmad Fauzan", order: "ORD-8112", amount: 185000, kind: "Pelunasan DP", status: "Menunggu", date: "08 Jun 2025" },
  { id: "PAY-2407", customer: "Pesantren Al-Hikmah", order: "ORD-8110", amount: 1250000, kind: "DP 30%", status: "Menunggu", date: "08 Jun 2025" },
  { id: "PAY-2406", customer: "Siti Rahmah", order: "ORD-8103", amount: 68000, kind: "Pembayaran penuh", status: "Terkonfirmasi", date: "07 Jun 2025" },
  { id: "PAY-2405", customer: "M. Ridwan", order: "ORD-8099", amount: 245000, kind: "Refund", status: "Ditinjau", date: "06 Jun 2025" },
  { id: "PAY-2404", customer: "Majelis Ilmu Cendekia", order: "ORD-8092", amount: 790000, kind: "DP 25%", status: "Menunggu", date: "05 Jun 2025" }
];

export const partnershipFixtures = [
  { id: "MIT-1204", applicant: "Pesantren Al-Hikmah", type: "Lembaga pendidikan", contact: "admin@alhikmah.test", submitted: "08 Jun 2025", status: "Menunggu" },
  { id: "MIT-1203", applicant: "Ust. Ahmad Fauzan", type: "Mitra pendidik", contact: "ahmad.fauzan@test.id", submitted: "07 Jun 2025", status: "Menunggu" },
  { id: "MIT-1202", applicant: "Toko Kitab Al-Mubarok", type: "Pembeli grosir", contact: "grosir@mubarok.test", submitted: "06 Jun 2025", status: "Dokumen kurang" },
  { id: "MIT-1201", applicant: "Madrasah Darussalam", type: "Lembaga pendidikan", contact: "info@darussalam.test", submitted: "04 Jun 2025", status: "Terverifikasi" }
];

export const ticketFixtures = [
  { id: "TKT-6032", customer: "Nadia K.", topic: "Status pengiriman", channel: "WhatsApp simulasi", updated: "5 menit lalu", status: "Baru" },
  { id: "TKT-6031", customer: "Fikri H.", topic: "Permintaan pelunasan DP", channel: "Email simulasi", updated: "22 menit lalu", status: "Diproses" },
  { id: "TKT-6030", customer: "Pesantren Al-Hikmah", topic: "Paket kurikulum", channel: "Web", updated: "1 jam lalu", status: "Menunggu" },
  { id: "TKT-6029", customer: "Salma R.", topic: "Penukaran Koin Ilmu", channel: "Web", updated: "2 jam lalu", status: "Dijawab" }
];

export const warehouseFixtures = [
  { id: "SKU-RS-02", book: "Riyadhus Shalihin", physicalStock: 18, reservedDp: 3, reservedPreorder: 2, packing: "Siap" },
  { id: "SKU-TA-02", book: "Tafsir Jalalain", physicalStock: 7, reservedDp: 1, reservedPreorder: 0, packing: "Dalam proses" },
  { id: "SKU-FQ-01", book: "Fathul Qarib Al-Mujib", physicalStock: 0, reservedDp: 0, reservedPreorder: 8, packing: "Menunggu stok" },
  { id: "SKU-IU-04", book: "Ihya' Ulumiddin", physicalStock: 5, reservedDp: 2, reservedPreorder: 1, packing: "Siap" }
];

export const userFixtures = [
  { id: "USR-1001", name: "Aisyah Rahman", email: "aisyah@example.test", role: "customer" as const, status: "Aktif" },
  { id: "USR-1002", name: "Ust. Ahmad Fauzan", email: "ahmad@example.test", role: "partner_educator" as const, status: "Aktif" },
  { id: "USR-1003", name: "Admin Katalog", email: "catalog@example.test", role: "catalog_admin" as const, status: "Aktif" },
  { id: "USR-1004", name: "Layanan Darul Ilmi", email: "support@example.test", role: "customer_service" as const, status: "Aktif" }
];
