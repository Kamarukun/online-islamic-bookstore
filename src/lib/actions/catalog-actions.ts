"use server";

import { z } from "zod";
import { getAuthorizedActionContext, getErrorMessage } from "@/lib/actions/server-guards";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const bookInputSchema = z.object({
  id: z.string().uuid().optional(),
  slug: z.string().trim().min(2).max(160).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  title: z.string().trim().min(1).max(240),
  arabic_title: z.string().trim().max(240).optional().nullable(),
  author: z.string().trim().min(1).max(180),
  editor: z.string().trim().max(180).optional().nullable(),
  description: z.string().trim().max(10_000).optional().nullable(),
  category_id: z.string().uuid().optional().nullable(),
  publisher_id: z.string().uuid().optional().nullable(),
  difficulty: z.enum(["beginner", "intermediate", "advanced"]).default("beginner"),
  paper_type: z.string().trim().min(1).max(60).default("bookpaper"),
  cover_type: z.string().trim().min(1).max(60).default("soft_cover"),
  volume_count: z.number().int().min(1).max(100).default(1),
  price: z.number().int().min(0).max(100_000_000),
  is_published: z.boolean()
});

export async function listPublishedBooksAction() {
  const { configured } = await getAuthorizedActionContext();
  if (!configured) return { ok: true as const, source: "fixture" as const, data: null };

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("books")
      .select("id, slug, title, arabic_title, author, editor, price, stock, is_published")
      .eq("is_published", true)
      .order("published_at", { ascending: false });
    if (error) return { ok: false as const, error: error.message };
    return { ok: true as const, source: "supabase" as const, data };
  } catch (error) {
    return { ok: false as const, error: getErrorMessage(error, "Katalog tidak dapat dimuat.") };
  }
}

export async function saveBookAction(input: unknown) {
  const parsed = bookInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, error: "Data buku belum valid." };
  const context = await getAuthorizedActionContext(["catalog_admin", "super_admin"]);
  if (!context.configured) return { ok: false as const, error: "Supabase belum dikonfigurasi." };
  if (!context.profile) return { ok: false as const, error: "Akses admin katalog diperlukan." };

  try {
    const supabase = await createSupabaseServerClient();
    const { id, ...values } = parsed.data;
    if (id) {
      const { data, error } = await supabase.from("books")
        .update(values)
        .eq("id", id)
        .select("id")
        .maybeSingle();
      if (error) return { ok: false as const, error: error.message };
      if (!data) return { ok: false as const, error: "Buku tidak ditemukan." };
    } else {
      const { error } = await supabase.from("books").insert(values);
      if (error) return { ok: false as const, error: error.message };
    }
    return { ok: true as const };
  } catch (error) {
    return { ok: false as const, error: getErrorMessage(error, "Perubahan katalog gagal disimpan.") };
  }
}
