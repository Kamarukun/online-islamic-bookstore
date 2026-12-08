import { books } from "./data";
import type { Book, CatalogFilters } from "./types";

export function getBooks(filters: CatalogFilters = {}): Book[] {
  const query = filters.q?.toLocaleLowerCase("id-ID");
  const result = books.filter((book) => {
    const searchText = [
      book.title,
      book.arabicTitle,
      book.author,
      book.editor,
      book.publisher,
      book.category
    ].join(" ").toLocaleLowerCase("id-ID");

    return (
      (!query || searchText.includes(query)) &&
      (!filters.category || book.category === filters.category) &&
      (!filters.school || book.school === filters.school) &&
      (!filters.difficulty || book.difficulty === filters.difficulty) &&
      (!filters.publisher || book.publisher === filters.publisher) &&
      (!filters.paper || book.paper === filters.paper) &&
      (!filters.coverType || book.coverType === filters.coverType) &&
      (filters.minPrice === undefined || book.price >= filters.minPrice) &&
      (filters.maxPrice === undefined || book.price <= filters.maxPrice) &&
      (!filters.inStock || book.stock > 0)
    );
  });

  switch (filters.sort) {
    case "newest":
      return result.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
    case "price-asc":
      return result.sort((a, b) => a.price - b.price);
    case "price-desc":
      return result.sort((a, b) => b.price - a.price);
    default:
      return result.sort((a, b) => b.popularity - a.popularity);
  }
}

export function getCatalogOptions() {
  const unique = (values: string[]) => [...new Set(values)].sort((a, b) => a.localeCompare(b, "id"));
  return {
    categories: unique(books.map((book) => book.category)),
    schools: unique(books.map((book) => book.school)),
    difficulties: unique(books.map((book) => book.difficulty)),
    publishers: unique(books.map((book) => book.publisher)),
    papers: unique(books.map((book) => book.paper)),
    coverTypes: unique(books.map((book) => book.coverType))
  };
}
