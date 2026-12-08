"use client";

import { useCallback, useState, type FormEvent } from "react";
import { z } from "zod";
import { ticketFixtures } from "@/features/dashboard/mock-data";
import { DataTable, type DataTableColumn } from "./data-table";
import { PageHeading } from "./page-heading";
import { Toast, type ToastMessage } from "./toast";

type TicketRow = (typeof ticketFixtures)[number];
const replySchema = z.string().trim().min(5, "Balasan minimal 5 karakter.");
const columns: DataTableColumn<TicketRow>[] = [
  { key: "id", header: "Tiket", render: (row) => <span className="font-semibold">{row.id}</span> },
  { key: "customer", header: "Pelanggan" },
  { key: "topic", header: "Topik" },
  { key: "channel", header: "Kanal" },
  { key: "updated", header: "Pembaruan" },
  { key: "status", header: "Status", render: (row) => <span className="rounded-full bg-cream px-2.5 py-1 text-xs font-semibold">{row.status}</span> }
];

export function SupportDesk() {
  const [rows, setRows] = useState<TicketRow[]>(() => [...ticketFixtures]);
  const [selectedId, setSelectedId] = useState(ticketFixtures[0]?.id ?? "");
  const [reply, setReply] = useState("");
  const [lastReply, setLastReply] = useState("");
  const [error, setError] = useState("");
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const dismissToast = useCallback(() => setToast(null), []);
  const selected = rows.find((row) => row.id === selectedId);

  function sendReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = replySchema.safeParse(reply);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Balasan tidak valid.");
      return;
    }
    if (!selected) {
      setError("Pilih tiket yang akan dibalas.");
      return;
    }
    setRows((current) => current.map((row) => row.id === selected.id ? { ...row, status: "Dijawab", updated: "Baru saja" } : row));
    setLastReply(parsed.data);
    setReply("");
    setError("");
    setToast({ message: `Balasan simulasi dicatat untuk ${selected.id}. Tidak ada pesan yang dikirim ke pelanggan.` });
  }

  return (
    <>
      <PageHeading eyebrow="[MOCK DATA]" title="Layanan pelanggan" description="Antrean tiket bantuan dan konsultasi. Balasan dicatat sebagai simulasi lokal dan tidak dikirim melalui WhatsApp atau email." />
      <DataTable<TicketRow>
        rows={rows}
        columns={columns}
        searchPlaceholder="Cari tiket, pelanggan, atau topik"
        actions={(row) => <button type="button" onClick={() => { setSelectedId(row.id); setError(""); }} className={`rounded-md px-3 py-1.5 text-xs font-semibold ${row.id === selectedId ? "bg-emerald text-white" : "border border-emerald/25 text-emerald"}`}>Buka</button>}
      />
      <section className="mt-5 rounded-2xl border border-charcoal/10 bg-white p-5 shadow-card">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div><h3 className="font-bold">{selected ? `Balas ${selected.id}` : "Pilih tiket"}</h3><p className="mt-1 text-xs text-charcoal/55">{selected ? `${selected.customer} · ${selected.topic} · ${selected.channel}` : "Pilih satu tiket untuk membuka panel balasan."}</p></div>
          <span className="rounded-full bg-cream px-3 py-1 text-[11px] font-semibold text-emerald">[MOCK DATA]</span>
        </div>
        {lastReply && <div className="mt-4 rounded-xl border border-emerald/15 bg-emerald/5 p-3"><p className="text-[11px] font-semibold uppercase text-emerald">Balasan simulasi terakhir</p><p className="mt-1 text-sm">{lastReply}</p></div>}
        <form onSubmit={sendReply} className="mt-4">
          <label className="block text-xs font-semibold text-charcoal/65">Pesan balasan<textarea value={reply} onChange={(event) => setReply(event.target.value)} disabled={!selected} rows={3} className="mt-1.5 w-full resize-y rounded-xl border border-charcoal/15 p-3 text-sm outline-none focus:border-emerald disabled:bg-paper" placeholder="Tulis balasan untuk dicatat sebagai simulasi" /></label>
          {error && <p role="alert" className="mt-2 text-xs text-red-700">{error}</p>}
          <button type="submit" disabled={!selected} className="mt-3 rounded-lg bg-emerald px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">Simpan balasan simulasi</button>
        </form>
      </section>
      <Toast toast={toast} onDismiss={dismissToast} />
    </>
  );
}
