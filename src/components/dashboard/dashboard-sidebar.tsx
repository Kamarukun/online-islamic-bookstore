"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Boxes,
  ChartNoAxesCombined,
  ClipboardList,
  Handshake,
  Headset,
  LayoutDashboard,
  LibraryBig,
  Settings,
  Wallet,
  X
} from "lucide-react";
import { getDashboardNavigation, ROLE_LABELS, type AppRole } from "@/lib/rbac";

const icons = {
  "Analitik bisnis": ChartNoAxesCombined,
  "Katalog & harga": BookOpen,
  "Kurasi & roadmap": LibraryBig,
  "Gudang & pengiriman": Boxes,
  Keuangan: Wallet,
  Kemitraan: Handshake,
  "Layanan pelanggan": Headset,
  "Manajemen sistem": Settings,
  "Akun & pesanan": ClipboardList
} as const;

export function DashboardSidebar({
  role,
  open,
  onClose
}: {
  role: AppRole;
  open: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();
  const navigation = getDashboardNavigation(role);

  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Tutup menu dashboard"
          className="fixed inset-0 z-30 bg-charcoal/40 lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[280px] flex-col border-r border-charcoal/10 bg-white transition-transform lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
        aria-label="Navigasi dashboard"
      >
        <div className="flex h-20 items-center justify-between border-b border-charcoal/10 px-6">
          <Link href="/dashboard" onClick={onClose} className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald text-white">
              <BookOpen size={21} />
            </span>
            <span>
              <span className="block font-bold text-emerald">Darul Ilmi</span>
              <span className="block text-xs text-charcoal/55">Ruang kerja</span>
            </span>
          </Link>
          <button type="button" className="rounded-lg p-2 text-charcoal/60 lg:hidden" onClick={onClose} aria-label="Tutup menu">
            <X size={20} />
          </button>
        </div>
        <div className="px-5 pt-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-charcoal/45">Menu utama</p>
        </div>
        <nav className="flex-1 space-y-1 px-3 py-3">
          {navigation.map((item) => {
            const Icon = icons[item.label as keyof typeof icons] ?? LayoutDashboard;
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                  active ? "bg-emerald text-white" : "text-charcoal/70 hover:bg-cream hover:text-emerald"
                }`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-charcoal/10 p-5">
          <div className="rounded-xl bg-cream p-3">
            <p className="text-xs text-charcoal/55">Role aktif</p>
            <p className="mt-1 text-sm font-semibold text-emerald">{ROLE_LABELS[role]}</p>
          </div>
          <Link href="/" className="mt-4 inline-flex text-xs font-medium text-charcoal/60 hover:text-emerald">Kembali ke toko</Link>
        </div>
      </aside>
    </>
  );
}
