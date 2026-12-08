"use client";

import { useCallback, useState } from "react";
import { MockShippingAdapter } from "@/lib/adapters/shipping-adapter";
import { SHIPPING_RATE_POLICY } from "@/features/commerce/policies";
import { warehouseFixtures } from "@/features/dashboard/mock-data";
import { DataTable, type DataTableColumn } from "./data-table";
import { ConfirmModal } from "./confirm-modal";
import { PageHeading } from "./page-heading";
import { Toast, type ToastMessage } from "./toast";

type StockRow = (typeof warehouseFixtures)[number] & { status: string };
const shippingAdapter = new MockShippingAdapter();

export function WarehouseAdmin() {
  const [rows, setRows] = useState<StockRow[]>(() => warehouseFixtures.map((row) => ({ ...row, status: row.packing })));
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const dismissToast = useCallback(() => setToast(null), []);

  function adjustStock(id: string, delta: number) {
    setRows((current) => current.map((row) => row.id === id
      ? { ...row, physicalStock: Math.max(0, row.physicalStock + delta) }
      : row));
    setToast({ message: "Stok fisik fixture diperbarui." });
  }

  function togglePacking(id: string) {
    setRows((current) => current.map((row) => {
      if (row.id !== id) return row;
      const next = row.packing === "Menunggu stok" ? "Menunggu stok" : row.packing === "Siap" ? "Dalam proses" : "Siap";
      return { ...row, packing: next, status: next };
    }));
    setToast({ message: "Status packing fixture diperbarui." });
  }

  async function createShipment() {
    const row = rows.find((item) => item.id === confirmId);
    setConfirmId(null);
    if (!row) return;
    try {
      const plan = await shippingAdapter.createShipmentPlan({
        orderId: `demo-${row.id}`,
        weightGrams: 2500,
        distanceKm: 24,
        method: "regular",
        policy: SHIPPING_RATE_POLICY
      });
      setToast({ message: `${plan.providerLabel}: ${plan.reference}, ${plan.message}` });
    } catch (error) {
      setToast({ message: error instanceof Error ? error.message : "Rencana pengiriman gagal dibuat.", tone: "info" });
    }
  }

  const columns: DataTableColumn<StockRow>[] = [
    { key: "book", header: "Buku / SKU", render: (row) => <div><p className="font-semibold text-charcoal">{row.book}</p><p className="text-xs text-charcoal/50">{row.id}</p></div> },
    { key: "physicalStock", header: "Stok fisik", render: (row) => <div className="flex items-center gap-2"><button type="button" aria-label={`Kurangi stok ${row.book}`} onClick={() => adjustStock(row.id, -1)} className="grid h-7 w-7 place-items-center rounded-md border border-charcoal/15">−</button><span className="min-w-5 text-center font-semibold">{row.physicalStock}</span><button type="button" aria-label={`Tambah stok ${row.book}`} onClick={() => adjustStock(row.id, 1)} className="grid h-7 w-7 place-items-center rounded-md border border-charcoal/15">+</button></div> },
    { key: "reservedDp", header: "Reservasi DP" },
    { key: "reservedPreorder", header: "Reservasi pre-order" },
    { key: "packing", header: "Packing", render: (row) => <span className="rounded-full bg-cream px-2.5 py-1 text-xs font-semibold text-emerald">{row.packing}</span> }
  ];

  return (
    <>
      <PageHeading eyebrow="[MOCK DATA]" title="Gudang & pengiriman" description="Pantau stok fisik, reservasi pembayaran DP/pre-order, status packing, dan buat rencana pengiriman simulasi." />
      <div className="mb-4 flex flex-wrap gap-3 text-xs">
        <span className="rounded-full border border-gold/35 bg-cream px-3 py-1.5 font-semibold text-charcoal">Reservasi DP: stok sementara</span>
        <span className="rounded-full border border-gold/35 bg-cream px-3 py-1.5 font-semibold text-charcoal">Pre-order: kapasitas tahun ajaran</span>
      </div>
      <DataTable<StockRow>
        rows={rows}
        columns={columns}
        searchPlaceholder="Cari SKU atau nama buku"
        actions={(row) => <div className="flex gap-2"><button type="button" onClick={() => togglePacking(row.id)} className="whitespace-nowrap rounded-md border border-emerald/25 px-2.5 py-1.5 text-xs font-semibold text-emerald">Ubah packing</button><button type="button" onClick={() => setConfirmId(row.id)} className="whitespace-nowrap rounded-md bg-emerald px-2.5 py-1.5 text-xs font-semibold text-white">Buat resi</button></div>}
      />
      <p className="mt-4 text-xs leading-5 text-charcoal/50">Catatan: pembaruan stok hanya lokal. Rencana/resi menggunakan adapter [MOCK / SANDBOX], tidak menghubungi ekspedisi dan tidak membuat booking.</p>
      <ConfirmModal
        open={Boolean(confirmId)}
        title="Buat rencana pengiriman simulasi?"
        description="Adapter akan membuat referensi lokal untuk satu pesanan contoh. Tidak ada resi asli atau booking kurir."
        confirmLabel="Buat rencana"
        onClose={() => setConfirmId(null)}
        onConfirm={() => void createShipment()}
      />
      <Toast toast={toast} onDismiss={dismissToast} />
    </>
  );
}
