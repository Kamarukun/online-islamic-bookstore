"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, LoaderCircle } from "lucide-react";
import {
  APP_ROLES,
  getDashboardLandingPath,
  ROLE_LABELS,
  type AppRole
} from "@/lib/rbac";

export function RoleSwitcher({ role }: { role: AppRole }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function changeRole(nextRole: AppRole) {
    if (nextRole === role || pending) return;
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/dashboard/dev-role", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ role: nextRole })
      });
      const payload = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(payload.error ?? "Role tidak dapat diganti.");
      router.push(getDashboardLandingPath(nextRole));
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Terjadi kesalahan saat mengganti role.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex items-center gap-2">
      <label htmlFor="dev-role-switcher" className="hidden text-xs font-medium text-charcoal/55 xl:block">Simulasi lokal</label>
      <div className="relative">
        <select
          id="dev-role-switcher"
          aria-label="Ganti role simulasi lokal"
          value={role}
          disabled={pending}
          onChange={(event) => void changeRole(event.target.value as AppRole)}
          className="max-w-40 appearance-none rounded-lg border border-gold/50 bg-cream py-2 pl-3 pr-8 text-xs font-semibold text-emerald outline-none focus:ring-2 focus:ring-gold disabled:opacity-60"
        >
          {APP_ROLES.map((option) => (
            <option key={option} value={option}>{ROLE_LABELS[option]}</option>
          ))}
        </select>
        {pending ? (
          <LoaderCircle size={14} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 animate-spin text-emerald" />
        ) : (
          <ChevronDown size={14} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-emerald" />
        )}
      </div>
      {error && <span role="alert" className="max-w-40 text-xs text-red-700">{error}</span>}
    </div>
  );
}
