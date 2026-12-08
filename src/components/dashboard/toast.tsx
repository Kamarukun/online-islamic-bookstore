"use client";

import { useEffect } from "react";
import { CheckCircle2, Info, X } from "lucide-react";

export type ToastMessage = { message: string; tone?: "success" | "info" };

export function Toast({
  toast,
  onDismiss
}: {
  toast: ToastMessage | null;
  onDismiss: () => void;
}) {
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(onDismiss, 4200);
    return () => window.clearTimeout(timer);
  }, [onDismiss, toast]);

  if (!toast) return null;
  const Icon = toast.tone === "info" ? Info : CheckCircle2;
  return (
    <div role="status" aria-live="polite" className="fixed bottom-5 right-5 z-[60] flex max-w-sm items-start gap-3 rounded-xl border border-emerald/15 bg-white p-4 shadow-xl">
      <Icon size={19} className="mt-0.5 shrink-0 text-emerald" />
      <p className="text-sm leading-5 text-charcoal">{toast.message}</p>
      <button type="button" onClick={onDismiss} aria-label="Tutup notifikasi" className="ml-1 text-charcoal/45 hover:text-charcoal"><X size={16} /></button>
    </div>
  );
}
