"use server";

import { z } from "zod";
import { createSupabaseServerClient, isSupabaseServerConfigured } from "@/lib/supabase/server";
import { getErrorMessage, isSafeLocalRedirect } from "@/lib/actions/server-guards";

const emailSchema = z.email().max(254);
const passwordSchema = z.string().min(8).max(128);
const signUpSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: emailSchema,
  password: passwordSchema
});
const signInSchema = z.object({ email: emailSchema, password: z.string().min(1).max(128) });

export type AuthActionResult = {
  ok: boolean;
  message?: string;
  error?: string;
  nextUrl?: string;
};

function unavailable(): AuthActionResult {
  return { ok: false, error: "Autentikasi belum tersedia. Konfigurasikan URL dan anon key Supabase." };
}

export async function signUpAction(formData: FormData): Promise<AuthActionResult> {
  const parsed = signUpSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    password: formData.get("password")
  });
  if (!parsed.success) return { ok: false, error: "Nama, email, atau kata sandi belum valid." };
  if (!isSupabaseServerConfigured()) return unavailable();

  try {
    const supabase = await createSupabaseServerClient();
    const origin = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
    const { data, error } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: {
        data: { full_name: parsed.data.fullName },
        emailRedirectTo: new URL("/auth/callback?next=%2Faccount", origin).toString()
      }
    });
    if (error) return { ok: false, error: error.message };
    if (!data.session) {
      return { ok: true, message: "Pendaftaran berhasil. Periksa email untuk mengonfirmasi akun." };
    }
    return { ok: true, message: "Akun berhasil dibuat.", nextUrl: "/account" };
  } catch (error) {
    return { ok: false, error: getErrorMessage(error, "Pendaftaran tidak dapat diproses.") };
  }
}

export async function signInAction(formData: FormData): Promise<AuthActionResult> {
  const parsed = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password")
  });
  if (!parsed.success) return { ok: false, error: "Email atau kata sandi belum valid." };
  if (!isSupabaseServerConfigured()) return unavailable();

  try {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.signInWithPassword(parsed.data);
    if (error) return { ok: false, error: error.message };
    const requestedPath = formData.get("next");
    const destination = typeof requestedPath === "string" && isSafeLocalRedirect(requestedPath)
      ? requestedPath
      : "/account";
    return { ok: true, nextUrl: destination };
  } catch (error) {
    return { ok: false, error: getErrorMessage(error, "Tidak dapat menghubungi layanan masuk.") };
  }
}

export async function signOutAction(): Promise<AuthActionResult> {
  if (!isSupabaseServerConfigured()) return unavailable();
  try {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.signOut();
    if (error) return { ok: false, error: error.message };
    return { ok: true, nextUrl: "/" };
  } catch (error) {
    return { ok: false, error: getErrorMessage(error, "Tidak dapat keluar dari akun.") };
  }
}

export async function resetPasswordRequestAction(formData: FormData): Promise<AuthActionResult> {
  const parsed = emailSchema.safeParse(formData.get("email"));
  if (!parsed.success) return { ok: false, error: "Masukkan alamat email yang valid." };
  if (!isSupabaseServerConfigured()) return unavailable();

  try {
    const supabase = await createSupabaseServerClient();
    const origin = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
    const redirectTo = new URL("/auth/callback", origin);
    redirectTo.searchParams.set("next", "/account?recovery=1");
    const { error } = await supabase.auth.resetPasswordForEmail(parsed.data, {
      redirectTo: redirectTo.toString()
    });
    if (error) return { ok: false, error: error.message };
    return { ok: true, message: "Jika email terdaftar, tautan pemulihan akan dikirim." };
  } catch (error) {
    return { ok: false, error: getErrorMessage(error, "Permintaan pemulihan tidak dapat diproses.") };
  }
}

export async function updatePasswordAction(formData: FormData): Promise<AuthActionResult> {
  const parsed = z.object({
    password: passwordSchema,
    confirmPassword: passwordSchema
  }).safeParse({
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword")
  });
  if (!parsed.success || parsed.data.password !== parsed.data.confirmPassword) {
    return { ok: false, error: "Kata sandi harus valid dan kedua isian harus sama." };
  }
  if (!isSupabaseServerConfigured()) return unavailable();

  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError) return { ok: false, error: authError.message };
    if (!user) return { ok: false, error: "Sesi pemulihan tidak valid atau sudah berakhir." };
    const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
    if (error) return { ok: false, error: error.message };
    return { ok: true, message: "Kata sandi berhasil diperbarui." };
  } catch (error) {
    return { ok: false, error: getErrorMessage(error, "Kata sandi tidak dapat diperbarui.") };
  }
}
