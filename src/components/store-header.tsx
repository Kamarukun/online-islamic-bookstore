"use client";

import Link from "next/link";
import { BookOpen, ShoppingBag, UserRound } from "lucide-react";
import { useStore } from "@/providers/store-provider";

export function StoreHeader() {
  const { cartCount } = useStore();
  return (
    <header className="sticky top-0 z-30 border-b border-[#e9e5db] bg-paper/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-5 px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2.5 text-emerald">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald text-cream">
            <BookOpen size={21} />
          </span>
          <span>
            <span className="block text-lg font-bold leading-tight">Darul Ilmi</span>
            <span className="block text-[10px] tracking-[.18em] text-charcoal/55">KITAB & ILMU</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-medium text-charcoal/75 md:flex">
          <Link className="transition hover:text-emerald" href="/">Beranda</Link>
          <Link className="text-emerald" href="/katalog">Katalog Buku</Link>
          <Link className="transition hover:text-emerald" href="/roadmaps">Roadmap Belajar</Link>
          <Link className="transition hover:text-emerald" href="/partnerships">Kemitraan</Link>
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/account" aria-label="Akun saya" className="hidden h-10 w-10 place-items-center rounded-full text-charcoal/70 hover:bg-cream sm:grid">
            <UserRound size={19} />
          </Link>
          <Link href="/checkout" aria-label={`Keranjang, ${cartCount} barang`} className="relative grid h-10 w-10 place-items-center rounded-full bg-cream text-emerald">
            <ShoppingBag size={19} />
            {cartCount > 0 && (
              <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-gold px-1 text-[10px] font-bold text-charcoal">
                {cartCount}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}
