import type { Metadata } from "next";
import { StoreHeader } from "@/components/store-header";
import { CatalogBrowser } from "@/components/catalog-browser";
import { getBooks, getCatalogOptions } from "@/features/catalog/service";

export const revalidate = 300;

export async function generateMetadata({
  searchParams
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}): Promise<Metadata> {
  const { q, category } = await searchParams;
  const query = q?.trim();
  const title = query
    ? `Hasil pencarian “${query.slice(0, 80)}” — Katalog Darul Ilmi`
    : category
      ? `${category.slice(0, 80)} — Katalog Darul Ilmi`
      : "Katalog Buku Islam — Darul Ilmi";
  return {
    title,
    description: query
      ? `Temukan kitab dan buku Islam yang sesuai dengan pencarian ${query.slice(0, 80)}.`
      : "Jelajahi koleksi kitab dan buku Islam berdasarkan bidang ilmu, tingkat, penerbit, dan format."
  };
}

export default function CatalogPage() {
  return (
    <>
      <StoreHeader />
      <CatalogBrowser initialBooks={getBooks()} options={getCatalogOptions()} />
    </>
  );
}
