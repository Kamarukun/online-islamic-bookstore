"use client";

import { useState } from "react";
import { updatePasswordAction } from "@/lib/actions/auth-actions";

export function PasswordResetForm() {
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(formData: FormData) {
    setMessage("");
    setErrorMessage("");
    setSubmitting(true);
    try {
      const result = await updatePasswordAction(formData);
      if (!result.ok) setErrorMessage(result.error ?? "Kata sandi tidak dapat diperbarui.");
      else setMessage(result.message ?? "Kata sandi diperbarui.");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Kata sandi tidak dapat diperbarui.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form action={handleSubmit} className="mt-5 space-y-4">
      <label className="block text-sm font-medium">
        Kata sandi baru
        <input required name="password" type="password" minLength={8} maxLength={128}
          autoComplete="new-password"
          className="mt-1.5 w-full rounded-lg border border-[#e7e2d7] px-3 py-2.5 outline-none focus:border-emerald" />
      </label>
      <label className="block text-sm font-medium">
        Ulangi kata sandi
        <input required name="confirmPassword" type="password" minLength={8} maxLength={128}
          autoComplete="new-password"
          className="mt-1.5 w-full rounded-lg border border-[#e7e2d7] px-3 py-2.5 outline-none focus:border-emerald" />
      </label>
      {errorMessage && <p role="alert" className="text-sm text-red-700">{errorMessage}</p>}
      {message && <p role="status" className="text-sm text-emerald">{message}</p>}
      <button type="submit" disabled={submitting}
        className="w-full rounded-lg bg-emerald px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-dark disabled:opacity-50">
        {submitting ? "Memperbarui..." : "Simpan kata sandi baru"}
      </button>
    </form>
  );
}
