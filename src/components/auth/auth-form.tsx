"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  resetPasswordRequestAction,
  signUpAction
} from "@/lib/actions/auth-actions";

type AuthFormMode = "register" | "forgot-password";

export function AuthForm({ mode }: { mode: AuthFormMode }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(formData: FormData) {
    setMessage("");
    setErrorMessage("");
    setSubmitting(true);
    try {
      const result = mode === "register"
        ? await signUpAction(formData)
        : await resetPasswordRequestAction(formData);
      if (!result.ok) {
        setErrorMessage(result.error ?? "Permintaan tidak dapat diproses.");
        return;
      }
      if (result.nextUrl) {
        router.replace(result.nextUrl);
        router.refresh();
      }
      setMessage(result.message ?? "Permintaan berhasil diproses.");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Permintaan tidak dapat diproses.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form action={handleSubmit} className="space-y-4">
      {mode === "register" && (
        <label className="block text-sm font-medium">
          Nama lengkap
          <input required name="fullName" autoComplete="name" minLength={2} maxLength={120}
            className="mt-1.5 w-full rounded-lg border border-[#e7e2d7] px-3 py-2.5 outline-none focus:border-emerald" />
        </label>
      )}
      <label className="block text-sm font-medium">
        Email
        <input required name="email" type="email" autoComplete="email"
          className="mt-1.5 w-full rounded-lg border border-[#e7e2d7] px-3 py-2.5 outline-none focus:border-emerald" />
      </label>
      {mode === "register" && (
        <label className="block text-sm font-medium">
          Kata sandi
          <input required name="password" type="password" autoComplete="new-password" minLength={8} maxLength={128}
            className="mt-1.5 w-full rounded-lg border border-[#e7e2d7] px-3 py-2.5 outline-none focus:border-emerald" />
        </label>
      )}
      {errorMessage && <p role="alert" className="text-sm text-red-700">{errorMessage}</p>}
      {message && <p role="status" className="text-sm text-emerald">{message}</p>}
      <button type="submit" disabled={submitting}
        className="w-full rounded-lg bg-emerald px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-dark disabled:cursor-not-allowed disabled:opacity-50">
        {submitting ? "Memproses..." : mode === "register" ? "Daftar" : "Kirim tautan pemulihan"}
      </button>
      <div className="text-sm">
        <Link href="/login" className="text-emerald hover:underline">Kembali ke masuk</Link>
      </div>
    </form>
  );
}
