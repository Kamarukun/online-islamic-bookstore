"use server";

import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { z } from "zod";
import { getAuthorizedActionContext, getErrorMessage } from "@/lib/actions/server-guards";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isLocalHostname } from "@/lib/rbac";

export type SupportTicketSummary = {
  id: string;
  subject: string;
  status: string;
  created_at: string;
  simulated?: boolean;
};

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

export async function listMySupportTicketsAction(): Promise<{
  ok: boolean;
  mode: "supabase" | "simulation";
  tickets: SupportTicketSummary[];
  error?: string;
}> {
  const context = await getAuthorizedActionContext();
  if (!context.configured) {
    if (await localSimulationAllowed()) return { ok: true, mode: "simulation", tickets: [] };
    return { ok: false, mode: "supabase", tickets: [], error: "Supabase belum dikonfigurasi." };
  }
  if (!context.user || !context.profile) return { ok: true, mode: "supabase", tickets: [] };

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("support_tickets")
      .select("id, subject, status, created_at")
      .eq("profile_id", context.user.id)
      .order("created_at", { ascending: false });
    if (error) return { ok: false, mode: "supabase", tickets: [], error: error.message };
    return { ok: true, mode: "supabase", tickets: data ?? [] };
  } catch (error) {
    return {
      ok: false,
      mode: "supabase",
      tickets: [],
      error: getErrorMessage(error, "Riwayat bantuan tidak dapat dimuat.")
    };
  }
}

export async function createSupportTicketAction(formData: FormData) {
  const parsed = z.object({
    subject: z.string().trim().min(3).max(180),
    message: z.string().trim().min(10).max(5_000)
  }).safeParse({
    subject: formData.get("subject"),
    message: formData.get("message")
  });
  if (!parsed.success) return { ok: false as const, error: "Subjek atau pesan belum valid." };

  const context = await getAuthorizedActionContext();
  if (!context.configured || !context.user || !context.profile) {
    if (await localSimulationAllowed()) {
      return {
        ok: true as const,
        mode: "simulation" as const,
        ticket: {
          id: `local-${randomUUID()}`,
          subject: parsed.data.subject,
          status: "open",
          created_at: new Date().toISOString(),
          simulated: true
        }
      };
    }
    return {
      ok: false as const,
      error: context.configured ? "Masuk diperlukan untuk membuat tiket." : "Supabase belum dikonfigurasi."
    };
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.from("support_tickets")
      .insert({
        profile_id: context.user.id,
        subject: parsed.data.subject,
        message: parsed.data.message,
        status: "open"
      })
      .select("id, subject, status, created_at")
      .single();
    if (error) return { ok: false as const, error: error.message };
    return { ok: true as const, mode: "supabase" as const, ticket: data };
  } catch (error) {
    return { ok: false as const, error: getErrorMessage(error, "Tiket tidak dapat dibuat.") };
  }
}
