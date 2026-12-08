import { StoreHeader } from "@/components/store-header";

export default function StorefrontLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <StoreHeader />
      {children}
      <footer className="mt-10 bg-[#173b30] text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-xs text-white/65 sm:flex-row sm:justify-between sm:px-6 lg:px-8">
          <p>© 2025 Darul Ilmi · Perpustakaan ilmu dalam genggaman</p>
          <p>[MOCK / SANDBOX] Informasi harga dan transaksi pratinjau</p>
        </div>
      </footer>
    </>
  );
}
