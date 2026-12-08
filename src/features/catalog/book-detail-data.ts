import type { Book } from "./types";

export type BookVariant = {
  id: string;
  label: string;
  paper: Book["paper"];
  coverType: Book["coverType"];
  price: number;
  stock: number;
  weightGrams: number;
  preOrderCapacity: number;
};

export type BookChapter = {
  number: number;
  titleArabic: string;
  titleLatin: string;
  startPage: number;
};

export type BookPreviewPage = {
  pageNumber: number;
  arabicText: string;
  note: string;
};

export type BookEditorialContent = {
  chapters: BookChapter[];
  methodology: string;
  audience: string;
  previewPages: BookPreviewPage[];
};

export function getBookVariants(book: Book): BookVariant[] {
  const alternatePaper: Book["paper"] =
    book.paper === "Bookpaper" ? "HVS" : "Bookpaper";
  const alternateCover: Book["coverType"] =
    book.coverType === "Hard cover" ? "Soft cover" : "Hard cover";
  const baseWeight = Math.max(book.volumeCount, 1) * 520;

  return [
    {
      id: `${book.id}:standard`,
      label: "Edisi standar",
      paper: book.paper,
      coverType: book.coverType,
      price: book.price,
      stock: book.stock,
      weightGrams: baseWeight,
      preOrderCapacity: Math.max(book.stock, 24)
    },
    {
      id: `${book.id}:alternate`,
      label: "Edisi alternatif",
      paper: alternatePaper,
      coverType: alternateCover,
      price: book.price + 15_000,
      stock: Math.floor(book.stock / 2),
      weightGrams: baseWeight + 80,
      preOrderCapacity: 12
    }
  ];
}

export function getBookVariant(book: Book, variantId?: string): BookVariant | undefined {
  const variants = getBookVariants(book);
  return variants.find((variant) => variant.id === variantId) ?? (variantId ? undefined : variants[0]);
}

export function getBookEditorialContent(book: Book): BookEditorialContent {
  return {
    chapters: [
      { number: 1, titleArabic: "مقدمة الكتاب", titleLatin: "Pendahuluan", startPage: 1 },
      { number: 2, titleArabic: "موضوعات الكتاب", titleLatin: "Pokok bahasan", startPage: 17 },
      { number: 3, titleArabic: "خاتمة الكتاب", titleLatin: "Penutup", startPage: 143 }
    ],
    methodology:
      `Catatan editorial demo untuk kategori ${book.category}. Keterangan metode penulisan edisi ini belum ditinjau dari naskah sumber.`,
    audience:
      `Tingkat katalog: ${book.difficulty}. Gunakan roadmap atau bimbingan guru bila Anda memerlukan urutan belajar.`,
    previewPages: [
      {
        pageNumber: 1,
        arabicText: "هذه معاينة تجريبية للصفحة، وليست نقلاً عن طبعة الكتاب.",
        note: `Pratinjau ilustratif halaman 1 untuk ${book.title}; cuplikan edisi asli belum tersedia.`
      },
      {
        pageNumber: 2,
        arabicText: "يمكن إضافة النص المحقق بعد مراجعة حقوق النشر والمصدر.",
        note: "Teks contoh: materi asli akan ditampilkan setelah sumber dan izin penerbit diverifikasi."
      }
    ]
  };
}
