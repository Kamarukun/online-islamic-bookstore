import { books as fixtureBooks } from "@/features/catalog/data";
import type { Book } from "@/features/catalog/types";
import { createSupabaseServerClient, isSupabaseServerConfigured } from "@/lib/supabase/server";

type CatalogBookRow = {
  slug: string;
  title: string;
  arabic_title: string | null;
  author: string;
  editor: string | null;
  price: number;
  compare_at_price: number | null;
  stock: number;
  popularity: number;
  published_at: string | null;
  volume_count: number;
  description: string | null;
};

const fixtureSlugAliases: Record<string, string> = {
  "an-nahwu-al-wadhih": "nahwu-wadhih"
};

export async function getShowcaseBooks(): Promise<Book[]> {
  if (!isSupabaseServerConfigured()) return fixtureBooks;
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("books")
    .select("slug, title, arabic_title, author, editor, price, compare_at_price, stock, popularity, published_at, volume_count, description")
    .eq("is_published", true)
    .order("popularity", { ascending: false });
  if (error) throw new Error(`Tidak dapat memuat buku pilihan: ${error.message}`);

  const fixtureBySlug = new Map(fixtureBooks.map((book) => [book.slug, book]));
  return (data ?? []).flatMap((row) => {
    const source = fixtureBySlug.get(row.slug) ?? fixtureBySlug.get(fixtureSlugAliases[row.slug]);
    if (!source) return [];
    const item = row as CatalogBookRow;
    return [{
      ...source,
      title: item.title,
      arabicTitle: item.arabic_title ?? source.arabicTitle,
      author: item.author,
      editor: item.editor ?? source.editor,
      price: item.price,
      ...(item.compare_at_price === null ? { originalPrice: undefined } : { originalPrice: item.compare_at_price }),
      stock: item.stock,
      popularity: item.popularity,
      publishedAt: item.published_at ?? source.publishedAt,
      volumeCount: item.volume_count,
      description: item.description ?? source.description
    }];
  });
}
