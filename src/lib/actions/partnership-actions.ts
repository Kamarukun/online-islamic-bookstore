"use server";

import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { z } from "zod";
import { getAuthorizedActionContext, getErrorMessage } from "@/lib/actions/server-guards";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isLocalHostname } from "@/lib/rbac";

const applicationSchema = z.object({
  organization_name: z.string().trim().min(2).max(180),
  application_type: z.enum(["partner_educator", "wholesale_buyer"]),
  message: z.string().trim().max(2_000).optional()
});

async function localSimulationAllowed() {
  if (process.env.NODE_ENV !== "development") return false;
  const host = (await headers()).get("host");
  if (!host) return false;
  try {
    return isLocalHostname(new URL(`http://${host}`).hostname);
  } catch {
    return false;
  }
}

function isValidDocumentSignature(type: string, bytes: Uint8Array) {
  if (type === "application/pdf") {
    return String.fromCharCode(...bytes.slice(0, 5)) === "%PDF-";
  }
  if (type === "image/png") {
    return bytes.length >= 8 && [137, 80, 78, 71, 13, 10, 26, 10].every((value, index) => bytes[index] === value);
  }
  if (type === "image/jpeg") {
    return bytes.length >= 3 && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
  }
  if (type === "image/webp") {
    return bytes.length >= 12 &&
      String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
      String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";
  }
  return false;
}

export async function submitPartnershipWithDocumentAction(formData: FormData) {
  const parsed = applicationSchema.safeParse({
    organization_name: formData.get("organization_name"),
    application_type: formData.get("application_type"),
    message: formData.get("message") || undefined
  });
  if (!parsed.success) return { ok: false as const, error: "Data pengajuan belum valid." };
  const context = await getAuthorizedActionContext();
  if (!context.configured || !context.user || !context.profile) {
    if (await localSimulationAllowed()) {
      return {
        ok: true as const,
        mode: "simulation" as const,
        message: "Mode simulasi lokal: pengajuan dan dokumen tidak disimpan."
      };
    }
    return {
      ok: false as const,
      error: context.configured ? "Masuk diperlukan untuk mengajukan kemitraan." : "Supabase belum dikonfigurasi."
    };
  }
  if (context.profile.role === "guest") {
    return { ok: false as const, error: "Masuk diperlukan untuk mengajukan kemitraan." };
  }

  const document = formData.get("document");
  let documentPath: string | null = null;
  if (document instanceof File && document.size > 0) {
    const allowedTypes = ["application/pdf", "image/jpeg", "image/png", "image/webp"];
    if (document.size > 5 * 1024 * 1024 || !allowedTypes.includes(document.type)) {
      return { ok: false as const, error: "Dokumen harus PDF/JPEG/PNG/WEBP dan maksimal 5 MB." };
    }
    const bytes = new Uint8Array(await document.arrayBuffer());
    if (!isValidDocumentSignature(document.type, bytes)) {
      return { ok: false as const, error: "Format file tidak sesuai dengan isi dokumen." };
    }
    const extension: Record<string, string> = {
      "application/pdf": "pdf",
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp"
    };
    documentPath = `${context.user.id}/${randomUUID()}.${extension[document.type]}`;
  } else if (document !== null && !(document instanceof File)) {
    return { ok: false as const, error: "Lampiran dokumen tidak valid." };
  }

  try {
    const supabase = await createSupabaseServerClient();
    if (document instanceof File && document.size > 0 && documentPath) {
      const { error: uploadError } = await supabase.storage
        .from("partnership-docs")
        .upload(documentPath, document, { contentType: document.type, upsert: false });
      if (uploadError) return { ok: false as const, error: `Dokumen gagal diunggah: ${uploadError.message}` };
    }

    const { error } = await supabase.from("partnership_applications").insert({
      ...parsed.data,
      user_id: context.user.id,
      document_path: documentPath,
      status: "pending"
    });
    if (error) {
      if (documentPath) {
        const { error: cleanupError } = await supabase.storage.from("partnership-docs").remove([documentPath]);
        if (cleanupError) {
          return {
            ok: false as const,
            error: `Pengajuan gagal: ${error.message}. Penghapusan lampiran gagal: ${cleanupError.message}`
          };
        }
      }
      return { ok: false as const, error: error.message };
    }
    return { ok: true as const, mode: "submitted" as const, message: "Pengajuan kemitraan berhasil dikirim." };
  } catch (error) {
    return { ok: false as const, error: getErrorMessage(error, "Pengajuan tidak dapat dikirim.") };
  }
}

export async function submitPartnershipApplicationAction(input: unknown) {
  const parsed = applicationSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, error: "Data pengajuan belum valid." };
  const context = await getAuthorizedActionContext();
  if (!context.configured) return { ok: false as const, error: "Supabase belum dikonfigurasi." };
  if (!context.user || !context.profile || context.profile.role === "guest") {
    return { ok: false as const, error: "Masuk diperlukan untuk mengajukan kemitraan." };
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.from("partnership_applications").insert({
      ...parsed.data,
      user_id: context.user.id,
      status: "pending"
    });
    if (error) return { ok: false as const, error: error.message };
    return { ok: true as const };
  } catch (error) {
    return { ok: false as const, error: getErrorMessage(error, "Pengajuan tidak dapat dikirim.") };
  }
}

export async function reviewPartnershipApplicationAction(input: unknown) {
  const parsed = z.object({
    applicationId: z.string().uuid(),
    decision: z.enum(["approved", "rejected"])
  }).safeParse(input);
  if (!parsed.success) return { ok: false as const, error: "Keputusan kemitraan belum valid." };
  const context = await getAuthorizedActionContext(["partnership_admin", "super_admin"]);
  if (!context.configured) return { ok: false as const, error: "Supabase belum dikonfigurasi." };
  if (!context.profile) return { ok: false as const, error: "Akses admin kemitraan diperlukan." };

  try {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.rpc("review_partnership_application", {
      p_application_id: parsed.data.applicationId,
      p_decision: parsed.data.decision
    });
    if (error) return { ok: false as const, error: error.message };
    return { ok: true as const };
  } catch (error) {
    return { ok: false as const, error: getErrorMessage(error, "Keputusan kemitraan gagal disimpan.") };
  }
}
