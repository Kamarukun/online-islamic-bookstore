"use client";

import { FormEvent, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { signInAction } from "@/lib/actions/auth-actions";
import { isSupabaseConfigured } from "@/lib/supabase/client";

export function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setSubmitting(true);

    try {
      const formData = new FormData(event.currentTarget);
      formData.set("email", email);
      formData.set("password", password);
      const result = await signInAction(formData);
      if (!result.ok) {
        setErrorMessage(result.error ?? "Tidak dapat masuk.");
        return;
      }

      const requestedPath = searchParams.get("next");
      const destination = requestedPath?.startsWith("/") && !requestedPath.startsWith("//")
        ? requestedPath : result.nextUrl ?? "/account";
      router.replace(destination);
      router.refresh();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Tidak dapat menghubungi layanan masuk.");
    } finally {
      setSubmitting(false);
    }
  }

  const supabaseReady = Boolean(
    isSupabaseConfigured()
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <input type="hidden" name="next" value={searchParams.get("next") ?? ""} />
      {!supabaseReady && (
        <p role="status" className="rounded-lg bg-cream px-4 py-3 text-sm text-charcoal/70">
          Masuk memerlukan konfigurasi Supabase. Tambahkan URL proyek dan anon key ke environment.
        </p>
      )}
      <label className="block text-sm font-medium">
        Email
        <input
          required
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="mt-1.5 w-full rounded-lg border border-[#e7e2d7] px-3 py-2.5 outline-none focus:border-emerald"
        />
      </label>
      <label className="block text-sm font-medium">
        Kata sandi
        <input
          required
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="mt-1.5 w-full rounded-lg border border-[#e7e2d7] px-3 py-2.5 outline-none focus:border-emerald"
        />
      </label>
      {errorMessage && <p role="alert" className="text-sm text-red-700">{errorMessage}</p>}
      <button
        type="submit"
        disabled={submitting || !supabaseReady}
        className="w-full rounded-lg bg-emerald px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-dark disabled:cursor-not-allowed disabled:opacity-50"
      >
        {submitting ? "Memeriksa..." : "Masuk"}
      </button>
      <div className="flex justify-between text-sm">
        <Link href="/forgot-password" className="text-emerald hover:underline">Lupa kata sandi?</Link>
        <Link href="/register" className="text-emerald hover:underline">Buat akun</Link>
      </div>
    </form>
  );
}
