"use client";

import { FormEvent, useState } from "react";
import { Star } from "lucide-react";
import { bookReviewSchema } from "@/features/catalog/review-schema";

type Review = { id: string; author: string; rating: number; body: string; demo?: boolean };

const sampleReviews: Review[] = [
  {
    id: "sample-1",
    author: "Contoh pembaca",
    rating: 5,
    body: "Contoh ulasan untuk pratinjau antarmuka. Bukan ulasan pembeli terverifikasi.",
    demo: true
  }
];

export function ReviewsPanel({ bookTitle }: { bookTitle: string }) {
  const [reviews, setReviews] = useState(sampleReviews);
  const [rating, setRating] = useState("5");
  const [body, setBody] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    const parsed = bookReviewSchema.safeParse({ rating: Number(rating), body });
    if (!parsed.success) {
      setErrorMessage(parsed.error.issues[0]?.message ?? "Periksa kembali ulasan Anda.");
      return;
    }

    setReviews((current) => [
      {
        id: `local-${Date.now()}`,
        author: "Ulasan Anda (lokal)",
        rating: parsed.data.rating,
        body: parsed.data.body
      },
      ...current
    ]);
    setBody("");
    setSuccessMessage("Ulasan ditambahkan pada pratinjau lokal. Belum dikirim ke server.");
  }

  return (
    <section className="mt-8 rounded-2xl border border-[#ebe7dd] bg-white p-5 sm:p-7">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[.14em] text-gold">Komunitas pembaca</p>
          <h2 className="mt-1 text-xl font-bold">Ulasan Pembeli</h2>
        </div>
        <span className="text-xs text-charcoal/50">{reviews.length} ulasan pada pratinjau</span>
      </div>
      <div className="mt-5 grid gap-6 lg:grid-cols-[1fr_.85fr]">
        <div className="space-y-3">
          {reviews.map((review) => (
            <article key={review.id} className="rounded-xl bg-paper p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold">{review.author}</h3>
                <div className="flex items-center gap-1 text-gold" aria-label={`Rating ${review.rating} dari 5`}>
                  {Array.from({ length: review.rating }, (_, index) => <Star key={index} size={13} fill="currentColor" />)}
                  <span className="ml-1 text-xs text-charcoal/55">{review.rating}/5</span>
                </div>
              </div>
              <p className="mt-2 text-sm leading-6 text-charcoal/70">{review.body}</p>
              {review.demo && <p className="mt-2 text-[10px] text-charcoal/45">Data contoh — bukan ulasan terverifikasi.</p>}
            </article>
          ))}
        </div>
        <form onSubmit={submitReview} className="space-y-3 rounded-xl border border-[#ebe7dd] p-4">
          <div>
            <h3 className="text-sm font-bold">Tulis ulasan</h3>
            <p className="mt-1 text-xs text-charcoal/55">Ulasan ini hanya tersimpan sementara di halaman.</p>
          </div>
          <label className="block text-xs font-medium">
            Rating
            <select value={rating} onChange={(event) => setRating(event.target.value)} className="mt-1 block w-full rounded-lg border border-[#e7e2d7] bg-white px-3 py-2.5 text-sm">
              {[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{value} / 5</option>)}
            </select>
          </label>
          <label className="block text-xs font-medium">
            Ulasan tentang {bookTitle}
            <textarea
              required
              minLength={10}
              maxLength={1000}
              rows={4}
              value={body}
              onChange={(event) => setBody(event.target.value)}
              className="mt-1 block w-full resize-y rounded-lg border border-[#e7e2d7] px-3 py-2.5 text-sm outline-none focus:border-emerald"
              placeholder="Bagikan pengalaman membaca (minimal 10 karakter)..."
            />
            <span className="mt-1 block text-right text-[11px] text-charcoal/45">{body.trim().length}/1000</span>
          </label>
          {errorMessage && <p role="alert" className="text-xs text-red-700">{errorMessage}</p>}
          {successMessage && <p role="status" className="text-xs text-emerald">{successMessage}</p>}
          <button type="submit" className="w-full rounded-lg bg-emerald px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-dark">
            Tambahkan ulasan
          </button>
        </form>
      </div>
    </section>
  );
}
