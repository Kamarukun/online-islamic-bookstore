import type { Metadata } from "next";
import { CustomBundleBuilder } from "@/components/bundles/custom-bundle-builder";

export const metadata: Metadata = {
  title: "Susun Paket Buku Kustom — Darul Ilmi",
  description: "Pilih judul dan jumlah eksemplar untuk kelas atau lembaga, lalu hitung estimasi paket."
};

export default function CustomBundlePage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="mb-8 max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[.16em] text-gold">Untuk kelas dan lembaga</p>
        <h1 className="mt-2 text-3xl font-bold">Susun paket buku pilihan</h1>
        <p className="mt-3 text-sm leading-6 text-charcoal/65">Pilih kitab dan jumlah per kelas. Estimasi akan menghitung satu skema diskon paket terbaik—tidak ditumpuk dengan potongan grosir atau mitra.</p>
      </header>
      <CustomBundleBuilder />
    </main>
  );
}
