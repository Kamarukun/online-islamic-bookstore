"use client";

import { useCallback, useState } from "react";
import { financeFixtures, formatCurrency } from "@/features/dashboard/mock-data";
import { DataTable, type DataTableColumn } from "./data-table";
import { ConfirmModal } from "./confirm-modal";
import { PageHeading } from "./page-heading";
import { Toast, type ToastMessage } from "./toast";

type PaymentRow = (typeof financeFixtures)[number];
type PendingAction = { id: string; kind: "settle" | "refund" } | null;

const columns: DataTableColumn<PaymentRow>[] = [
  { key: "id", header: "ID pembayaran", render: (row) => <span className="font-semibold text-charcoal">{row.id}</span> },
  { key: "customer", header: "Pelanggan / Pesanan", render: (row) => <span>{row.customer}<br /><span className="text-xs text-charcoal/50">{row.order}</span></span> },
  { key: "kind", header: "Jenis transaksi" },
  { key: "amount", header: "Nominal", render: (row) => <span className="font-semibold">{formatCurrency(row.amount)}</span> },
  { key: "date", header: "Tanggal" },
  { key: "status", header: "Status", render: (row) => <span className="rounded-full bg-cream px-2.5 py-1 text-xs font-semibold text-charcoal/75">{row.status}</span> }
];

export function FinanceAdmin() {
  const [rows, setRows] = useState<PaymentRow[]>(() => [...financeFixtures]);
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const dismissToast = useCallback(() => setToast(null), []);

  function applyAction() {
    if (!pendingAction) return;
    const action = pendingAction;
    setRows((current) => current.map((row) => row.id !== action.id ? row : {
      ...row,
      status: action.kind === "refund" ? "Refund diproses" : "Terkonfirmasi"
    }));
    setPendingAction(null);
    setToast({ message: action.kind === "refund" ? "[MOCK DATA] Refund ditandai diproses; dana tidak dikirim." : "[MOCK DATA] Pembayaran ditandai terkonfirmasi." });
  }

  const pendingTotal = rows.filter((row) => row.status === "Menunggu").reduce((total, row) => total + row.amount, 0);
  const refundCount = rows.filter((row) => row.kind === "Refund").length;
  const pendingRow = rows.find((row) => row.id === pendingAction?.id);

  return (
    <>
      <PageHeading eyebrow="[MOCK DATA]" title="Keuangan & pembayaran" description="Kelola daftar DP, pelunasan, refund, dan ringkasan pembayaran. Aksi hanya mengubah status fixture; tidak memproses uang." />
      <div className="mb-5 grid gap-4 sm:grid-cols-3">
        <SummaryCard label="Pembayaran menunggu" value={formatCurrency(pendingTotal)} />
        <SummaryCard label="Transaksi DP / pelunasan" value={`${rows.filter((row) => row.kind !== "Refund").length}`} />
        <SummaryCard label="Permintaan refund" value={`${refundCount}`} />
      </div>
      <DataTable<PaymentRow>
        rows={rows}
        columns={columns}
        searchPlaceholder="Cari pembayaran, pelanggan, atau pesanan"
        actions={(row) => (
          <button
            type="button"
            disabled={row.status === "Terkonfirmasi" || row.status === "Refund diproses"}
            onClick={() => setPendingAction({ id: row.id, kind: row.kind === "Refund" ? "refund" : "settle" })}
            className="whitespace-nowrap rounded-md border border-emerald/25 px-2.5 py-1.5 text-xs font-semibold text-emerald disabled:opacity-40"
          >
            {row.kind === "Refund" ? "Proses refund" : "Konfirmasi bayar"}
          </button>
        )}
      />
      <p className="mt-4 text-xs leading-5 text-charcoal/50">Laporan dan tindakan keuangan pada halaman ini adalah data uji lokal, bukan konfirmasi pembayaran atau refund provider.</p>
      <ConfirmModal
        open={Boolean(pendingAction)}
        title={pendingAction?.kind === "refund" ? "Tandai refund diproses?" : "Konfirmasi pembayaran?"}
        description={pendingRow ? `${pendingRow.customer} · ${pendingRow.order} · ${formatCurrency(pendingRow.amount)}. Ini hanya mengubah status fixture dan tidak mengirim atau menerima dana.` : "Aksi fixture."}
        confirmLabel={pendingAction?.kind === "refund" ? "Tandai diproses" : "Konfirmasi"}
        tone={pendingAction?.kind === "refund" ? "danger" : "default"}
        onClose={() => setPendingAction(null)}
        onConfirm={applyAction}
      />
      <Toast toast={toast} onDismiss={dismissToast} />
    </>
  );
}

function SummaryCard({ label, value }: { label: string; value: string }) {
  return <article className="rounded-2xl border border-charcoal/10 bg-white p-5 shadow-card"><p className="text-xs text-charcoal/55">{label}</p><p className="mt-2 text-xl font-bold text-emerald">{value}</p></article>;
}
