import Link from "next/link";
import { AuthForm } from "@/components/auth/auth-form";

export const metadata = { title: "Lupa kata sandi — Darul Ilmi" };

export default function ForgotPasswordPage() {
  return (
    <main className="grid min-h-screen place-items-center px-4 py-10">
      <section className="w-full max-w-md rounded-2xl border border-[#ebe7dd] bg-white p-7 shadow-card sm:p-9">
        <Link href="/" className="mb-7 inline-flex items-center gap-2 text-emerald">
          <span className="font-bold">Darul Ilmi</span>
        </Link>
        <h1 className="text-2xl font-bold">Pulihkan kata sandi</h1>
        <p className="mb-6 mt-2 text-sm text-charcoal/60">Masukkan email akun untuk meminta tautan pemulihan.</p>
        <AuthForm mode="forgot-password" />
      </section>
    </main>
  );
}
