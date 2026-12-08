"use client";

import { useEffect } from "react";
import { AlertTriangle, X } from "lucide-react";

export function ConfirmModal({
  open,
  title,
  description,
  confirmLabel = "Konfirmasi",
  cancelLabel = "Batal",
  onConfirm,
  onClose,
  tone = "default"
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onClose: () => void;
  tone?: "default" | "danger";
}) {
  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, open]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-charcoal/45 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section role="dialog" aria-modal="true" aria-labelledby="confirm-title" className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <span className={`grid h-10 w-10 place-items-center rounded-xl ${tone === "danger" ? "bg-red-50 text-red-700" : "bg-cream text-gold"}`}>
            <AlertTriangle size={20} />
          </span>
          <button type="button" onClick={onClose} aria-label="Tutup" className="rounded-lg p-1 text-charcoal/45 hover:bg-cream"><X size={19} /></button>
        </div>
        <h2 id="confirm-title" className="mt-4 text-lg font-bold">{title}</h2>
        <p className="mt-2 text-sm leading-6 text-charcoal/65">{description}</p>
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-lg border border-charcoal/15 px-4 py-2 text-sm font-semibold text-charcoal/70">{cancelLabel}</button>
          <button type="button" onClick={onConfirm} className={`rounded-lg px-4 py-2 text-sm font-semibold text-white ${tone === "danger" ? "bg-red-700 hover:bg-red-800" : "bg-emerald hover:bg-emerald-dark"}`}>{confirmLabel}</button>
        </div>
      </section>
    </div>
  );
}
