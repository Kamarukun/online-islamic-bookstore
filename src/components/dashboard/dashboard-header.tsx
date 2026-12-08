"use client";

import { Menu } from "lucide-react";
import { usePathname } from "next/navigation";
import { ROLE_LABELS, type AppRole } from "@/lib/rbac";
import { RoleSwitcher } from "./role-switcher";

const TITLES: Record<string, string> = {
  "/dashboard/analytics": "Analitik bisnis",
  "/dashboard/catalog": "Katalog & harga",
  "/dashboard/curation": "Kurasi & roadmap",
  "/dashboard/warehouse": "Gudang & pengiriman",
  "/dashboard/finance": "Keuangan",
  "/dashboard/partnerships": "Kemitraan",
  "/dashboard/support": "Layanan pelanggan",
  "/dashboard/system": "Manajemen sistem",
  "/dashboard/account": "Akun & pesanan"
};

export function DashboardHeader({
  role,
  roleSwitcherEnabled,
  onOpenSidebar
}: {
  role: AppRole;
  roleSwitcherEnabled: boolean;
  onOpenSidebar: () => void;
}) {
  const pathname = usePathname();
  const title = TITLES[pathname] ?? "Dashboard";

  return (
    <header className="sticky top-0 z-20 border-b border-charcoal/10 bg-paper/95 backdrop-blur">
      <div className="flex min-h-[76px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            className="rounded-lg border border-charcoal/10 bg-white p-2 text-charcoal/70 lg:hidden"
            aria-label="Buka navigasi dashboard"
            onClick={onOpenSidebar}
          >
            <Menu size={19} />
          </button>
          <div className="min-w-0">
            <p className="hidden text-xs text-charcoal/50 sm:block">Dashboard <span className="mx-1">/</span> {title}</p>
            <h1 className="truncate text-lg font-bold text-charcoal sm:mt-1">{title}</h1>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {roleSwitcherEnabled && <RoleSwitcher role={role} />}
          {!roleSwitcherEnabled && (
            <span className="rounded-full border border-gold/40 bg-cream px-3 py-1.5 text-xs font-semibold text-emerald">
              {ROLE_LABELS[role]}
            </span>
          )}
        </div>
      </div>
    </header>
  );
}
