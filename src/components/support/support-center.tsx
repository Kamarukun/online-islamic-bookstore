"use client";

import { useState, type FormEvent } from "react";
import { createSupportTicketAction, type SupportTicketSummary } from "@/lib/actions/support-actions";

export function SupportCenter({
  initialTickets,
  initialError,
  mode
}: {
  initialTickets: SupportTicketSummary[];
  initialError?: string;
  mode: "supabase" | "simulation";
}) {
  const [tickets, setTickets] = useState(initialTickets);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(initialError ?? "");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    setPending(true);
    try {
      const form = event.currentTarget;
      const result = await createSupportTicketAction(new FormData(form));
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setTickets((current) => [result.ticket, ...current]);
      const simulated = "simulated" in result.ticket && result.ticket.simulated;
      setMessage(simulated ? "Tiket simulasi dibuat; data tidak disimpan." : "Tiket berhasil dibuat.");
      form.reset();
    } catch {
      setError("Tiket tidak dapat dibuat. Silakan coba kembali.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[.9fr_1.1fr]">
      <form onSubmit={submit} className="h-fit space-y-4 rounded-2xl border border-[#ebe7dd] bg-white p-5 sm:p-6">
        <div>
          <h2 className="text-lg font-bold">Buat tiket bantuan</h2>
          <p className="mt-1 text-sm text-charcoal/60">Ceritakan pertanyaan mengenai katalog, pesanan, akun, atau konsultasi kitab.</p>
        </div>
        <label className="block text-sm font-medium">
          Subjek
          <input required minLength={3} maxLength={180} name="subject" className="mt-1.5 w-full rounded-lg border border-[#e7e2d7] px-3 py-2.5" />
        </label>
        <label className="block text-sm font-medium">
          Pesan
          <textarea required minLength={10} maxLength={5000} rows={6} name="message" className="mt-1.5 w-full rounded-lg border border-[#e7e2d7] px-3 py-2.5" />
        </label>
        <button type="submit" disabled={pending} className="rounded-lg bg-emerald px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60">
          {pending ? "Mengirim..." : "Kirim tiket"}
        </button>
        {mode === "simulation" && <p className="text-xs text-charcoal/50">Mode lokal simulasi: tiket tidak disimpan.</p>}
        {message && <p role="status" className="text-sm text-emerald">{message}</p>}
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      </form>
      <section>
        <div className="mb-4"><h2 className="text-lg font-bold">Riwayat tiket</h2><p className="mt-1 text-sm text-charcoal/60">Tiket bantuan akun Anda yang terbaru.</p></div>
        {tickets.length ? (
          <ul className="space-y-3">
            {tickets.map((ticket) => (
              <li key={ticket.id} className="rounded-xl border border-[#ebe7dd] bg-white p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-semibold">{ticket.subject}</h3>
                  <span className="rounded-full bg-cream px-2.5 py-1 text-xs font-medium text-emerald">{ticket.status.replace("_", " ")}</span>
                </div>
                <p className="mt-2 text-xs text-charcoal/50">{new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" }).format(new Date(ticket.created_at))}{ticket.simulated ? " · simulasi" : ""}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-xl border border-dashed border-[#d9d3c7] bg-white p-6 text-sm text-charcoal/55">Belum ada tiket bantuan.</p>
        )}
      </section>
    </div>
  );
}
