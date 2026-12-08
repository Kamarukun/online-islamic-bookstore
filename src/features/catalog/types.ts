export type Book = {
  id: string;
  slug: string;
  title: string;
  arabicTitle: string;
  author: string;
  editor: string;
  publisher: string;
  category: string;
  school: string;
  difficulty: "Pemula" | "Menengah" | "Lanjutan";
  paper: "HVS" | "Bookpaper" | "Kertas ivory";
  coverType: "Soft cover" | "Hard cover";
  volumeCount: number;
  price: number;
  originalPrice?: number;
  stock: number;
  popularity: number;
  publishedAt: string;
  coverColor: string;
  description: string;
};

export type CatalogFilters = {
  q?: string;
  category?: string;
  school?: string;
  difficulty?: string;
  publisher?: string;
  paper?: string;
  coverType?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  sort?: "popular" | "newest" | "price-asc" | "price-desc";
};
