import Link from "next/link";
import { Suspense } from "react";
import { BookOpen } from "lucide-react";
import { SignInForm } from "@/components/sign-in-form";

export const metadata = { title: "Masuk — Darul Ilmi" };

export default function SignInPage() {
  return (
    <main className="grid min-h-screen place-items-center px-4 py-10">
      <section className="w-full max-w-md rounded-2xl border border-[#ebe7dd] bg-white p-7 shadow-card sm:p-9">
        <Link href="/" className="mb-7 inline-flex items-center gap-2 text-emerald">
          <BookOpen size={22} />
          <span className="font-bold">Darul Ilmi</span>
        </Link>
        <h1 className="text-2xl font-bold">Selamat datang kembali</h1>
        <p className="mb-6 mt-2 text-sm text-charcoal/60">Masuk untuk melanjutkan perjalanan ilmu Anda.</p>
        <Suspense fallback={<p className="text-sm text-charcoal/55">Memuat formulir...</p>}>
          <SignInForm />
        </Suspense>
      </section>
    </main>
  );
}
