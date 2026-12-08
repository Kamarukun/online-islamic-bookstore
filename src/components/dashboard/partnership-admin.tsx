"use client";

import { useCallback, useState } from "react";
import { partnershipFixtures } from "@/features/dashboard/mock-data";
import { DataTable, type DataTableColumn } from "./data-table";
import { ConfirmModal } from "./confirm-modal";
import { PageHeading } from "./page-heading";
import { Toast, type ToastMessage } from "./toast";

type ApplicationRow = (typeof partnershipFixtures)[number];
type ReviewAction = { id: string; outcome: "Terverifikasi" | "Ditolak" } | null;

const columns: DataTableColumn<ApplicationRow>[] = [
  { key: "id", header: "ID pengajuan", render: (row) => <span className="font-semibold">{row.id}</span> },
  { key: "applicant", header: "Pemohon", render: (row) => <span>{row.applicant}<br /><span className="text-xs text-charcoal/50">{row.contact}</span></span> },
  { key: "type", header: "Jenis" },
  { key: "submitted", header: "Diajukan" },
  { key: "status", header: "Status", render: (row) => <span className="rounded-full bg-cream px-2.5 py-1 text-xs font-semibold">{row.status}</span> }
];

export function PartnershipAdmin() {
  const [rows, setRows] = useState<ApplicationRow[]>(() => [...partnershipFixtures]);
  const [review, setReview] = useState<ReviewAction>(null);
  const [preview, setPreview] = useState<ApplicationRow | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const dismissToast = useCallback(() => setToast(null), []);

  function applyReview() {
    if (!review) return;
    const action = review;
    setRows((current) => current.map((row) => row.id === action.id ? { ...row, status: action.outcome } : row));
    setReview(null);
    setToast({ message: `[MOCK DATA] Pengajuan ${action.id} diperbarui menjadi ${action.outcome}.` });
  }

  const selected = rows.find((row) => row.id === review?.id);
  return (
    <>
      <PageHeading eyebrow="[MOCK DATA]" title="Verifikasi kemitraan" description="Tinjau permohonan ustaz, lembaga pendidikan, dan wholesale. Pratinjau dokumen bersifat placeholder, keputusan tidak tersimpan ke Supabase." />
      <DataTable<ApplicationRow>
        rows={rows}
        columns={columns}
        searchPlaceholder="Cari nama, kontak, atau ID pengajuan"
        actions={(row) => (
          <div className="flex flex-wrap gap-1.5">
            <button type="button" onClick={() => setPreview(row)} className="rounded-md border border-charcoal/15 px-2 py-1.5 text-xs font-semibold">Dokumen</button>
            <button type="button" disabled={row.status === "Terverifikasi" || row.status === "Ditolak"} onClick={() => setReview({ id: row.id, outcome: "Terverifikasi" })} className="rounded-md bg-emerald px-2 py-1.5 text-xs font-semibold text-white disabled:opacity-40">Setujui</button>
            <button type="button" disabled={row.status === "Terverifikasi" || row.status === "Ditolak"} onClick={() => setReview({ id: row.id, outcome: "Ditolak" })} className="rounded-md border border-red-200 px-2 py-1.5 text-xs font-semibold text-red-700 disabled:opacity-40">Tolak</button>
          </div>
        )}
      />
      <p className="mt-4 text-xs leading-5 text-charcoal/50">Dokumen identitas asli tidak ditampilkan dalam fixture ini. Gunakan storage privat dan kebijakan akses terverifikasi ketika integrasi Supabase diaktifkan.</p>
      <ConfirmModal
        open={Boolean(review)}
        title={review?.outcome === "Terverifikasi" ? "Setujui pengajuan?" : "Tolak pengajuan?"}
        description={selected ? `${selected.applicant} · ${selected.type}. Perubahan status hanya berlaku pada data fixture lokal.` : "Aksi fixture."}
        confirmLabel={review?.outcome === "Terverifikasi" ? "Setujui" : "Tolak"}
        tone={review?.outcome === "Ditolak" ? "danger" : "default"}
        onClose={() => setReview(null)}
        onConfirm={applyReview}
      />
      <ConfirmModal
        open={Boolean(preview)}
        title="Pratinjau dokumen [MOCK DATA]"
        description={preview ? `Placeholder berkas untuk ${preview.applicant}: dokumen_${preview.id.toLowerCase()}.pdf. Tidak ada dokumen nyata yang disediakan oleh fixture.` : ""}
        confirmLabel="Tutup pratinjau"
        cancelLabel="Kembali"
        onClose={() => setPreview(null)}
        onConfirm={() => setPreview(null)}
      />
      <Toast toast={toast} onDismiss={dismissToast} />
    </>
  );
}
