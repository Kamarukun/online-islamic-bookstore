"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { submitPartnershipWithDocumentAction } from "@/lib/actions/partnership-actions";

export function PartnershipApplicationForm() {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setError("");
    setMessage("");
    setPending(true);
    try {
      const result = await submitPartnershipWithDocumentAction(new FormData(form));
      if (result.ok) {
        setMessage(result.message);
        if (result.mode === "submitted") form.reset();
      } else {
        setError(result.error);
      }
    } catch {
      setError("Pengajuan tidak dapat dikirim. Silakan coba kembali.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-2xl border border-[#ebe7dd] bg-white p-5 sm:p-6">
      <h2 className="text-lg font-bold">Ajukan kemitraan</h2>
      <p className="text-sm leading-6 text-charcoal/60">Masuk diperlukan saat Supabase aktif. Untuk pengembangan lokal tanpa Supabase, formulir berjalan dalam mode simulasi dan tidak menyimpan data.</p>
      <label className="block text-sm font-medium">
        Nama lembaga/organisasi
        <input required minLength={2} maxLength={180} name="organization_name" className="mt-1.5 w-full rounded-lg border border-[#e7e2d7] px-3 py-2.5" />
      </label>
      <label className="block text-sm font-medium">
        Jenis kemitraan
        <select name="application_type" className="mt-1.5 w-full rounded-lg border border-[#e7e2d7] bg-white px-3 py-2.5">
          <option value="partner_educator">Partner Educator</option>
          <option value="wholesale_buyer">Wholesale Buyer</option>
        </select>
      </label>
      <label className="block text-sm font-medium">
        Ceritakan kebutuhan Anda
        <textarea name="message" rows={4} maxLength={2000} className="mt-1.5 w-full rounded-lg border border-[#e7e2d7] px-3 py-2.5" />
      </label>
      <label className="block text-sm font-medium">
        Dokumen pendukung <span className="font-normal text-charcoal/50">(opsional)</span>
        <input type="file" name="document" accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp" className="mt-1.5 block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-cream file:px-3 file:py-2 file:text-sm file:font-semibold file:text-emerald" />
        <span className="mt-1 block text-xs font-normal text-charcoal/50">PDF/JPEG/PNG/WEBP, maksimal 5 MB. File disimpan privat.</span>
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className="rounded-lg bg-emerald px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60">
          {pending ? "Mengirim..." : "Kirim pengajuan"}
        </button>
        <Link href="/login?next=%2Fpartnerships" className="text-sm font-semibold text-emerald hover:underline">Masuk ke akun</Link>
      </div>
      {message && <p role="status" className="text-sm text-emerald">{message}</p>}
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    </form>
  );
}
