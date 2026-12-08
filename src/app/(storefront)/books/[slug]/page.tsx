import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BookDetail } from "@/components/book-detail/book-detail";
import { books } from "@/features/catalog/data";
import {
  getBookEditorialContent,
  getBookVariants
} from "@/features/catalog/book-detail-data";
import { getCurrentVerifiedPartner } from "@/lib/supabase/commerce-identity";

async function findBook(slug: string) {
  return books.find((book) => book.slug === slug);
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const book = await findBook(slug);
  if (!book) return { title: "Buku tidak ditemukan — Darul Ilmi" };
  return {
    title: `${book.title} — Katalog Darul Ilmi`,
    description: `${book.title} karya ${book.author}. ${book.description}`,
    openGraph: { title: book.title, description: book.description }
  };
}

export default async function BookPage({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const book = await findBook(slug);
  if (!book) notFound();

  const verifiedPartner = await getCurrentVerifiedPartner();
  return (
    <BookDetail
      book={book}
      variants={getBookVariants(book)}
      content={getBookEditorialContent(book)}
      verifiedPartner={verifiedPartner}
    />
  );
}
