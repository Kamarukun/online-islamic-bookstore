"use client";

import { useCallback, useState, type FormEvent } from "react";
import { Plus, Save, X } from "lucide-react";
import { z } from "zod";
import type { Book } from "@/features/catalog/types";
import { catalogFixtures, formatCurrency, MOCK_DATA_LABEL } from "@/features/dashboard/mock-data";
import { DataTable, type DataTableColumn } from "./data-table";
import { PageHeading } from "./page-heading";
import { Toast, type ToastMessage } from "./toast";

const bookFormSchema = z.object({
  title: z.string().trim().min(2, "Judul Latin minimal 2 karakter."),
  arabicTitle: z.string().trim().min(1, "Judul Arab wajib diisi."),
  author: z.string().trim().min(2, "Muallif wajib diisi."),
  editor: z.string().trim().min(2, "Muhaqqiq/pemeriksa wajib diisi."),
  publisher: z.string().trim().min(2, "Penerbit wajib diisi."),
  volumeCount: z.coerce.number().int().min(1).max(100),
  price: z.coerce.number().int().positive(),
  stock: z.coerce.number().int().min(0)
});

type BookForm = z.infer<typeof bookFormSchema>;
type VariantRow = {
  id: string;
  bookId: string;
  bookTitle: string;
  paper: Book["paper"];
  coverType: Book["coverType"];
  price: number;
  stock: number;
};
type WholesaleTier = { id: string; minimum: number; discount: number };

const blankForm: BookForm = {
  title: "",
  arabicTitle: "",
  author: "",
  editor: "",
  publisher: "",
  volumeCount: 1,
  price: 0,
  stock: 0
};

const initialVariants: VariantRow[] = catalogFixtures.map((book) => ({
  id: `${book.id}-variant`,
  bookId: book.id,
  bookTitle: book.title,
  paper: book.paper,
  coverType: book.coverType,
  price: book.price,
  stock: book.stock
}));

const columns: DataTableColumn<Book>[] = [
  { key: "title", header: "Judul Latin", render: (book) => <div><p className="font-semibold text-charcoal">{book.title}</p><p dir="rtl" className="font-arabic text-xs text-charcoal/60">{book.arabicTitle}</p></div> },
  { key: "author", header: "Muallif / Muhaqqiq", render: (book) => <span>{book.author}<br /><span className="text-xs text-charcoal/50">{book.editor}</span></span> },
  { key: "publisher", header: "Penerbit" },
  { key: "volumeCount", header: "Jilid" },
  { key: "price", header: "Harga", render: (book) => formatCurrency(book.price) },
  { key: "stock", header: "Stok" }
];

function slugify(title: string) {
  return title.toLocaleLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function CatalogAdmin() {
  const [bookRows, setBookRows] = useState<Book[]>(() => [...catalogFixtures]);
  const [variants, setVariants] = useState<VariantRow[]>(initialVariants);
  const [tiers, setTiers] = useState<WholesaleTier[]>([
    { id: "tier-5", minimum: 5, discount: 5 },
    { id: "tier-20", minimum: 20, discount: 10 },
    { id: "tier-50", minimum: 50, discount: 15 }
  ]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<BookForm>(blankForm);
  const [formError, setFormError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [showVariantForm, setShowVariantForm] = useState(false);
  const [variantForm, setVariantForm] = useState({ bookId: bookRows[0]?.id ?? "", paper: "Bookpaper" as Book["paper"], coverType: "Soft cover" as Book["coverType"], price: 0, stock: 0 });
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const dismissToast = useCallback(() => setToast(null), []);

  function openCreateForm() {
    setEditingId(null);
    setForm(blankForm);
    setFormError("");
    setShowForm(true);
  }

  function openEditForm(book: Book) {
    setEditingId(book.id);
    setForm({
      title: book.title,
      arabicTitle: book.arabicTitle,
      author: book.author,
      editor: book.editor,
      publisher: book.publisher,
      volumeCount: book.volumeCount,
      price: book.price,
      stock: book.stock
    });
    setFormError("");
    setShowForm(true);
  }

  function saveBook(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = bookFormSchema.safeParse(form);
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "Periksa kembali data buku.");
      return;
    }
    if (editingId) {
      setBookRows((rows) => rows.map((book) => book.id === editingId
        ? { ...book, ...parsed.data, slug: slugify(parsed.data.title) }
        : book));
      setToast({ message: "Perubahan buku tersimpan pada fixture lokal." });
    } else {
      const newBook: Book = {
        ...parsed.data,
        id: `local-${Date.now()}`,
        slug: slugify(parsed.data.title),
        category: "Fikih",
        school: "Umum",
        difficulty: "Pemula",
        paper: "Bookpaper",
        coverType: "Soft cover",
        popularity: 0,
        publishedAt: new Date().toISOString().slice(0, 10),
        coverColor: "#145A45",
        description: "Buku demo yang ditambahkan dari dashboard lokal."
      };
      setBookRows((rows) => [newBook, ...rows]);
      setToast({ message: "Buku demo ditambahkan pada fixture lokal." });
    }
    setShowForm(false);
  }

  function addVariant(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const book = bookRows.find((item) => item.id === variantForm.bookId);
    if (!book || !Number.isSafeInteger(variantForm.price) || variantForm.price < 0 || !Number.isSafeInteger(variantForm.stock) || variantForm.stock < 0) {
      setToast({ message: "Pilih buku dan masukkan harga serta stok berupa bilangan bulat non-negatif.", tone: "info" });
      return;
    }
    setVariants((rows) => [{
      ...variantForm,
      id: `local-variant-${Date.now()}`,
      bookTitle: book.title
    }, ...rows]);
    setShowVariantForm(false);
    setToast({ message: "Varian demo ditambahkan." });
  }

  function addTier() {
    setTiers((rows) => [...rows, { id: `tier-${Date.now()}`, minimum: 1, discount: 1 }]);
  }

  return (
    <>
      <PageHeading
        eyebrow={MOCK_DATA_LABEL}
        title="Katalog & harga"
        description="Kelola metadata bibliografi, varian, dan tingkatan grosir. Perubahan tersimpan sementara di browser dan tidak mengubah database."
        action={<button type="button" onClick={openCreateForm} className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-dark"><Plus size={17} />Tambah buku</button>}
      />
      <DataTable<Book>
        rows={bookRows}
        columns={columns}
        searchPlaceholder="Cari judul, muallif, atau penerbit"
        actions={(book) => <button type="button" onClick={() => openEditForm(book)} className="rounded-md border border-emerald/25 px-3 py-1.5 text-xs font-semibold text-emerald hover:bg-emerald/5">Edit</button>}
      />

      <section className="mt-6 grid gap-5 xl:grid-cols-2">
        <div className="rounded-2xl border border-charcoal/10 bg-white p-5 shadow-card">
          <div className="flex items-center justify-between gap-3">
            <div><h3 className="font-bold">Varian buku</h3><p className="mt-1 text-xs text-charcoal/55">Jenis kertas, sampul, harga, dan stok simulasi.</p></div>
            <button type="button" onClick={() => setShowVariantForm((visible) => !visible)} className="rounded-lg border border-emerald/25 px-3 py-2 text-xs font-semibold text-emerald">Tambah varian</button>
          </div>
          {showVariantForm && (
            <form onSubmit={addVariant} className="mt-4 grid gap-3 rounded-xl bg-paper p-4 sm:grid-cols-2">
              <label className="text-xs font-medium text-charcoal/70 sm:col-span-2">Buku<select value={variantForm.bookId} onChange={(event) => setVariantForm((state) => ({ ...state, bookId: event.target.value }))} className="mt-1 w-full rounded-lg border border-charcoal/15 bg-white p-2 text-sm"><option value="">Pilih buku</option>{bookRows.map((book) => <option key={book.id} value={book.id}>{book.title}</option>)}</select></label>
              <label className="text-xs font-medium text-charcoal/70">Kertas<select value={variantForm.paper} onChange={(event) => setVariantForm((state) => ({ ...state, paper: event.target.value as Book["paper"] }))} className="mt-1 w-full rounded-lg border border-charcoal/15 bg-white p-2 text-sm"><option>HVS</option><option>Bookpaper</option><option>Kertas ivory</option></select></label>
              <label className="text-xs font-medium text-charcoal/70">Sampul<select value={variantForm.coverType} onChange={(event) => setVariantForm((state) => ({ ...state, coverType: event.target.value as Book["coverType"] }))} className="mt-1 w-full rounded-lg border border-charcoal/15 bg-white p-2 text-sm"><option>Soft cover</option><option>Hard cover</option></select></label>
              <label className="text-xs font-medium text-charcoal/70">Harga (Rp)<input type="number" min="0" step="1" value={variantForm.price} onChange={(event) => setVariantForm((state) => ({ ...state, price: Number(event.target.value) }))} className="mt-1 w-full rounded-lg border border-charcoal/15 p-2 text-sm" /></label>
              <label className="text-xs font-medium text-charcoal/70">Stok<input type="number" min="0" step="1" value={variantForm.stock} onChange={(event) => setVariantForm((state) => ({ ...state, stock: Number(event.target.value) }))} className="mt-1 w-full rounded-lg border border-charcoal/15 p-2 text-sm" /></label>
              <button type="submit" className="rounded-lg bg-emerald px-3 py-2 text-sm font-semibold text-white sm:col-span-2">Simpan varian simulasi</button>
            </form>
          )}
          <div className="mt-4 divide-y divide-charcoal/10">
            {variants.map((variant) => (
              <div key={variant.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                <div><p className="font-medium">{variant.bookTitle}</p><p className="text-xs text-charcoal/55">{variant.paper} · {variant.coverType} · stok {variant.stock}</p></div>
                <span className="shrink-0 font-semibold">{formatCurrency(variant.price)}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-2xl border border-charcoal/10 bg-white p-5 shadow-card">
          <div className="flex items-center justify-between gap-3">
            <div><h3 className="font-bold">Tier harga grosir</h3><p className="mt-1 text-xs text-charcoal/55">Contoh aturan kuantitas, berlaku sebagai fixture.</p></div>
            <button type="button" onClick={addTier} className="rounded-lg border border-emerald/25 px-3 py-2 text-xs font-semibold text-emerald">Tambah tier</button>
          </div>
          <div className="mt-4 grid grid-cols-[1fr_1fr_auto] gap-3 border-b border-charcoal/10 pb-2 text-[11px] font-semibold uppercase text-charcoal/50"><span>Minimal jumlah</span><span>Diskon (%)</span><span>Aksi</span></div>
          {tiers.map((tier) => (
            <div key={tier.id} className="grid grid-cols-[1fr_1fr_auto] items-center gap-3 border-b border-charcoal/10 py-3">
              <input aria-label="Jumlah minimal tier" type="number" min="1" value={tier.minimum} onChange={(event) => setTiers((rows) => rows.map((row) => row.id === tier.id ? { ...row, minimum: Math.max(1, Number(event.target.value)) } : row))} className="w-full rounded-lg border border-charcoal/15 p-2 text-sm" />
              <input aria-label="Persentase diskon tier" type="number" min="0" max="100" value={tier.discount} onChange={(event) => setTiers((rows) => rows.map((row) => row.id === tier.id ? { ...row, discount: Math.min(100, Math.max(0, Number(event.target.value))) } : row))} className="w-full rounded-lg border border-charcoal/15 p-2 text-sm" />
              <button type="button" aria-label="Hapus tier harga" onClick={() => setTiers((rows) => rows.filter((row) => row.id !== tier.id))} className="rounded-md p-2 text-charcoal/50 hover:bg-red-50 hover:text-red-700"><X size={15} /></button>
            </div>
          ))}
        </div>
      </section>

      {showForm && (
        <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-charcoal/45 p-4">
          <form onSubmit={saveBook} className="my-4 w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl" aria-label={editingId ? "Edit buku" : "Tambah buku"}>
            <div className="flex items-start justify-between gap-4">
              <div><p className="text-xs font-semibold uppercase tracking-wide text-gold">{MOCK_DATA_LABEL}</p><h3 className="mt-1 text-xl font-bold">{editingId ? "Edit metadata buku" : "Tambah buku"}</h3></div>
              <button type="button" onClick={() => setShowForm(false)} aria-label="Tutup form" className="rounded-lg p-2 text-charcoal/50 hover:bg-cream"><X size={18} /></button>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="text-xs font-semibold text-charcoal/65">Judul Latin<input required value={form.title} onChange={(event) => setForm((state) => ({ ...state, title: event.target.value }))} dir="ltr" className="mt-1.5 w-full rounded-lg border border-charcoal/15 p-2.5 text-sm" /></label>
              <label className="text-xs font-semibold text-charcoal/65">Judul Arab<input required value={form.arabicTitle} onChange={(event) => setForm((state) => ({ ...state, arabicTitle: event.target.value }))} dir="rtl" className="font-arabic mt-1.5 w-full rounded-lg border border-charcoal/15 p-2.5 text-base" /></label>
              <label className="text-xs font-semibold text-charcoal/65">Muallif<input required value={form.author} onChange={(event) => setForm((state) => ({ ...state, author: event.target.value }))} className="mt-1.5 w-full rounded-lg border border-charcoal/15 p-2.5 text-sm" /></label>
              <label className="text-xs font-semibold text-charcoal/65">Muhaqqiq / pemeriksa<input required value={form.editor} onChange={(event) => setForm((state) => ({ ...state, editor: event.target.value }))} className="mt-1.5 w-full rounded-lg border border-charcoal/15 p-2.5 text-sm" /></label>
              <label className="text-xs font-semibold text-charcoal/65 sm:col-span-2">Penerbit<input required value={form.publisher} onChange={(event) => setForm((state) => ({ ...state, publisher: event.target.value }))} className="mt-1.5 w-full rounded-lg border border-charcoal/15 p-2.5 text-sm" /></label>
              <label className="text-xs font-semibold text-charcoal/65">Jumlah jilid<input required type="number" min="1" max="100" value={form.volumeCount} onChange={(event) => setForm((state) => ({ ...state, volumeCount: Number(event.target.value) }))} className="mt-1.5 w-full rounded-lg border border-charcoal/15 p-2.5 text-sm" /></label>
              <label className="text-xs font-semibold text-charcoal/65">Harga (Rp)<input required type="number" min="1" value={form.price} onChange={(event) => setForm((state) => ({ ...state, price: Number(event.target.value) }))} className="mt-1.5 w-full rounded-lg border border-charcoal/15 p-2.5 text-sm" /></label>
              <label className="text-xs font-semibold text-charcoal/65">Stok fisik<input required type="number" min="0" value={form.stock} onChange={(event) => setForm((state) => ({ ...state, stock: Number(event.target.value) }))} className="mt-1.5 w-full rounded-lg border border-charcoal/15 p-2.5 text-sm" /></label>
            </div>
            {formError && <p role="alert" className="mt-3 text-sm text-red-700">{formError}</p>}
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" onClick={() => setShowForm(false)} className="rounded-lg border border-charcoal/15 px-4 py-2 text-sm font-semibold">Batal</button>
              <button type="submit" className="inline-flex items-center gap-2 rounded-lg bg-emerald px-4 py-2 text-sm font-semibold text-white"><Save size={16} />Simpan fixture</button>
            </div>
          </form>
        </div>
      )}
      <Toast toast={toast} onDismiss={dismissToast} />
    </>
  );
}
