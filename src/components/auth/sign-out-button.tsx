"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signOutAction } from "@/lib/actions/auth-actions";

export function SignOutButton() {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSignOut() {
    setSubmitting(true);
    setErrorMessage("");
    const result = await signOutAction();
    if (!result.ok) {
      setErrorMessage(result.error ?? "Tidak dapat keluar.");
      setSubmitting(false);
      return;
    }
    router.replace(result.nextUrl ?? "/");
    router.refresh();
  }

  return (
    <div>
      <button type="button" onClick={handleSignOut} disabled={submitting}
        className="rounded-lg bg-emerald px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
        {submitting ? "Keluar..." : "Keluar"}
      </button>
      {errorMessage && <p role="alert" className="mt-2 text-sm text-red-700">{errorMessage}</p>}
    </div>
  );
}
