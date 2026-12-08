"use client";

import { useState, type FormEvent } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { PageHeading } from "./page-heading";
import { Toast, type ToastMessage } from "./toast";

type Chapter = { id: string; arabic: string; latin: string; page: number };
const initialChapters: Chapter[] = [
  { id: "c1", arabic: "كتاب الطهارة", latin: "Kitab Thaharah", page: 12 },
  { id: "c2", arabic: "كتاب الصلاة", latin: "Kitab Shalat", page: 47 },
  { id: "c3", arabic: "كتاب الزكاة", latin: "Kitab Zakat", page: 106 }
];
const initialRoadmap = ["Pengantar ilmu dan adab", "Matan dasar", "Syarah dan latihan", "Kajian lanjutan"];

export function CurationAdmin() {
  const [chapters, setChapters] = useState(initialChapters);
  const [chapterForm, setChapterForm] = useState({ arabic: "", latin: "", page: 1 });
  const [analysis, setAnalysis] = useState("Kitab ini menyusun pembahasan secara bertahap dengan merujuk dalil dan penjelasan ulama. Cocok sebagai bahan pengantar halaqah dan pembelajaran pesantren.");
  const [savedAnalysis, setSavedAnalysis] = useState(analysis);
  const [roadmap, setRoadmap] = useState(initialRoadmap);
  const [newStep, setNewStep] = useState("");
  const [packages, setPackages] = useState(["Kurikulum Madrasah Diniyah — Tingkat Ula", "Paket Kajian Hadis Pemula"]);
  const [newPackage, setNewPackage] = useState("");
  const [toast, setToast] = useState<ToastMessage | null>(null);

  function addChapter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!chapterForm.arabic.trim() || !chapterForm.latin.trim() || !Number.isSafeInteger(chapterForm.page) || chapterForm.page < 1) {
      setToast({ message: "Isi judul Arab, judul Latin, dan halaman awal dengan benar.", tone: "info" });
      return;
    }
    setChapters((rows) => [...rows, { ...chapterForm, id: `chapter-${Date.now()}` }]);
    setChapterForm({ arabic: "", latin: "", page: 1 });
    setToast({ message: "Bab ditambahkan ke fihris simulasi." });
  }

  function moveStep(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= roadmap.length) return;
    setRoadmap((steps) => {
      const next = [...steps];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  return (
    <>
      <PageHeading eyebrow="[MOCK DATA]" title="Kurasi konten" description="Editor fihris, analisis isi, Learning Roadmap, dan paket kurikulum. Perubahan disimpan sementara di state halaman." />
      <div className="grid gap-5 xl:grid-cols-2">
        <section className="rounded-2xl border border-charcoal/10 bg-white p-5 shadow-card">
          <div className="flex items-start justify-between gap-3"><div><h3 className="font-bold">Editor Fihris</h3><p className="mt-1 text-xs text-charcoal/55">Indeks bab terstruktur untuk contoh kitab.</p></div><span className="rounded-full bg-cream px-3 py-1 text-[11px] font-semibold text-emerald">[MOCK DATA]</span></div>
          <div className="mt-4 divide-y divide-charcoal/10">
            {chapters.map((chapter, index) => (
              <div key={chapter.id} className="flex items-center gap-3 py-3">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-cream text-xs font-semibold text-emerald">{index + 1}</span>
                <div className="min-w-0 flex-1"><p dir="rtl" className="font-arabic text-base">{chapter.arabic}</p><p dir="ltr" className="text-xs text-charcoal/60">{chapter.latin} · hlm. {chapter.page}</p></div>
                <button type="button" onClick={() => setChapters((rows) => rows.filter((item) => item.id !== chapter.id))} aria-label={`Hapus ${chapter.latin}`} className="rounded-md p-2 text-charcoal/40 hover:bg-red-50 hover:text-red-700"><Trash2 size={15} /></button>
              </div>
            ))}
          </div>
          <form onSubmit={addChapter} className="mt-4 grid gap-2 rounded-xl bg-paper p-3 sm:grid-cols-[1fr_1fr_76px_auto]">
            <input aria-label="Judul bab Arab" dir="rtl" placeholder="Judul Arab" value={chapterForm.arabic} onChange={(event) => setChapterForm((state) => ({ ...state, arabic: event.target.value }))} className="font-arabic min-w-0 rounded-lg border border-charcoal/15 bg-white px-3 py-2 text-sm" />
            <input aria-label="Judul bab Latin" placeholder="Judul Latin" value={chapterForm.latin} onChange={(event) => setChapterForm((state) => ({ ...state, latin: event.target.value }))} className="min-w-0 rounded-lg border border-charcoal/15 bg-white px-3 py-2 text-sm" />
            <input aria-label="Halaman awal bab" type="number" min="1" value={chapterForm.page} onChange={(event) => setChapterForm((state) => ({ ...state, page: Number(event.target.value) }))} className="rounded-lg border border-charcoal/15 bg-white px-3 py-2 text-sm" />
            <button type="submit" aria-label="Tambah bab" className="grid place-items-center rounded-lg bg-emerald px-3 py-2 text-white"><Plus size={17} /></button>
          </form>
        </section>

        <section className="rounded-2xl border border-charcoal/10 bg-white p-5 shadow-card">
          <h3 className="font-bold">Analisis isi</h3>
          <p className="mt-1 text-xs text-charcoal/55">Ringkasan substansi, metodologi penulis, dan sasaran pembaca.</p>
          <label className="mt-4 block text-xs font-semibold text-charcoal/65">Ringkasan editorial<textarea rows={6} value={analysis} onChange={(event) => setAnalysis(event.target.value)} className="mt-1.5 w-full resize-y rounded-xl border border-charcoal/15 p-3 text-sm leading-6 outline-none focus:border-emerald" /></label>
          <div className="mt-3 rounded-xl bg-cream/60 p-3"><p className="text-xs font-semibold text-emerald">Pratinjau tersimpan</p><p className="mt-1 text-sm leading-6 text-charcoal/65">{savedAnalysis}</p></div>
          <button type="button" onClick={() => { setSavedAnalysis(analysis); setToast({ message: "Analisis isi disimpan pada fixture lokal." }); }} className="mt-4 rounded-lg bg-emerald px-4 py-2 text-sm font-semibold text-white">Simpan analisis</button>
        </section>

        <section className="rounded-2xl border border-charcoal/10 bg-white p-5 shadow-card">
          <h3 className="font-bold">Urutan Learning Roadmap</h3>
          <p className="mt-1 text-xs text-charcoal/55">Atur tahap belajar memakai tombol naik/turun.</p>
          <ol className="mt-4 space-y-2">
            {roadmap.map((step, index) => (
              <li key={`${step}-${index}`} className="flex items-center gap-3 rounded-xl bg-paper p-3">
                <span className="grid h-7 w-7 place-items-center rounded-full bg-emerald text-xs font-bold text-white">{index + 1}</span>
                <span className="flex-1 text-sm font-medium">{step}</span>
                <button type="button" aria-label={`Naikkan ${step}`} onClick={() => moveStep(index, -1)} disabled={index === 0} className="rounded-md p-1.5 text-charcoal/55 hover:bg-white disabled:opacity-30"><ArrowUp size={15} /></button>
                <button type="button" aria-label={`Turunkan ${step}`} onClick={() => moveStep(index, 1)} disabled={index === roadmap.length - 1} className="rounded-md p-1.5 text-charcoal/55 hover:bg-white disabled:opacity-30"><ArrowDown size={15} /></button>
                <button type="button" aria-label={`Hapus ${step}`} onClick={() => setRoadmap((rows) => rows.filter((_, itemIndex) => itemIndex !== index))} className="rounded-md p-1.5 text-charcoal/45 hover:bg-red-50 hover:text-red-700"><Trash2 size={15} /></button>
              </li>
            ))}
          </ol>
          <form onSubmit={(event) => { event.preventDefault(); const title = newStep.trim(); if (!title) return; setRoadmap((rows) => [...rows, title]); setNewStep(""); }} className="mt-3 flex gap-2">
            <input value={newStep} onChange={(event) => setNewStep(event.target.value)} aria-label="Tahap roadmap baru" placeholder="Tambah tahap belajar" className="min-w-0 flex-1 rounded-lg border border-charcoal/15 px-3 py-2 text-sm" />
            <button className="rounded-lg border border-emerald/25 px-3 text-emerald" type="submit" aria-label="Tambahkan tahap"><Plus size={17} /></button>
          </form>
        </section>

        <section className="rounded-2xl border border-charcoal/10 bg-white p-5 shadow-card">
          <h3 className="font-bold">Paket kurikulum pesantren</h3>
          <p className="mt-1 text-xs text-charcoal/55">Fixture paket belajar untuk pengelolaan kurasi.</p>
          <ul className="mt-4 space-y-2">
            {packages.map((item) => <li key={item} className="flex items-center gap-3 rounded-xl bg-paper px-4 py-3 text-sm"><span className="h-2 w-2 rounded-full bg-gold" /><span className="flex-1">{item}</span><button type="button" onClick={() => setPackages((rows) => rows.filter((row) => row !== item))} className="text-xs font-semibold text-red-700">Hapus</button></li>)}
          </ul>
          <form onSubmit={(event) => { event.preventDefault(); const title = newPackage.trim(); if (!title) return; setPackages((rows) => [...rows, title]); setNewPackage(""); }} className="mt-4 flex gap-2">
            <input value={newPackage} onChange={(event) => setNewPackage(event.target.value)} aria-label="Nama paket kurikulum baru" placeholder="Nama paket kurikulum" className="min-w-0 flex-1 rounded-lg border border-charcoal/15 px-3 py-2 text-sm" />
            <button type="submit" className="rounded-lg bg-emerald px-3 py-2 text-sm font-semibold text-white">Tambah</button>
          </form>
        </section>
      </div>
      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </>
  );
}
