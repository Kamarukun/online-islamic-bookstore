import { Coins, Heart, ShoppingBag } from "lucide-react";
import type { AppRole } from "@/lib/rbac";
import { ROLE_LABELS } from "@/lib/rbac";
import { DataTable, type DataTableColumn } from "./data-table";
import { PageHeading } from "./page-heading";

type Order = { id: string; date: string; items: string; total: string; status: string };
const orders: Order[] = [
  { id: "ORD-8112", date: "08 Jun 2025", items: "Riyadhus Shalihin · 1", total: "Rp185.000", status: "Menunggu pelunasan" },
  { id: "ORD-8061", date: "28 Mei 2025", items: "Aqidatul Awam · 2", total: "Rp90.000", status: "Dikirim" },
  { id: "ORD-7990", date: "17 Mei 2025", items: "Al-Arba'in An-Nawawiyah · 1", total: "Rp68.000", status: "Selesai" }
];
const columns: DataTableColumn<Order>[] = [
  { key: "id", header: "Pesanan" },
  { key: "date", header: "Tanggal" },
  { key: "items", header: "Item" },
  { key: "total", header: "Total" },
  { key: "status", header: "Status", render: (order) => <span className="rounded-full bg-cream px-2.5 py-1 text-xs font-semibold">{order.status}</span> }
];

export function CustomerAccount({ role }: { role: AppRole }) {
  return (
    <>
      <PageHeading eyebrow="[MOCK DATA]" title="Akun & pesanan" description={`Ringkasan area ${ROLE_LABELS[role]}. Pesanan, saldo Koin Ilmu, dan wishlist yang ditampilkan adalah data contoh.`} />
      <div className="grid gap-4 sm:grid-cols-3">
        <AccountCard icon={<ShoppingBag size={20} />} title="Pesanan aktif" value="2 pesanan" />
        <AccountCard icon={<Coins size={20} />} title="Saldo Koin Ilmu" value="460 koin" />
        <AccountCard icon={<Heart size={20} />} title="Wishlist" value="3 buku" />
      </div>
      <section className="mt-6">
        <h3 className="mb-3 font-bold">Riwayat pesanan [MOCK DATA]</h3>
        <DataTable<Order> rows={orders} columns={columns} searchPlaceholder="Cari ID pesanan atau status" />
      </section>
      {role === "wholesale_buyer" && <div className="mt-5 rounded-2xl border border-gold/30 bg-cream/60 p-5"><h3 className="font-bold text-emerald">Pembelian kolektif</h3><p className="mt-1 text-sm leading-6 text-charcoal/65">Draft pesanan kolektif demonstrasi: 24 buku untuk 3 anggota kelompok. Harga grosir aktual mengikuti pricing engine saat checkout.</p></div>}
      {role === "partner_educator" && <div className="mt-5 rounded-2xl border border-gold/30 bg-cream/60 p-5"><h3 className="font-bold text-emerald">Kemitraan pendidik</h3><p className="mt-1 text-sm leading-6 text-charcoal/65">Status verifikasi yang ditampilkan hanya simulasi lokal. Hak harga mitra aktual tetap harus diverifikasi server-side.</p></div>}
    </>
  );
}

function AccountCard({ icon, title, value }: { icon: React.ReactNode; title: string; value: string }) {
  return <article className="rounded-2xl border border-charcoal/10 bg-white p-5 shadow-card"><span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald/10 text-emerald">{icon}</span><p className="mt-4 text-sm text-charcoal/55">{title}</p><p className="mt-1 text-xl font-bold">{value}</p></article>;
}
