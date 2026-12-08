"use server";

import { getAuthorizedActionContext, getErrorMessage } from "@/lib/actions/server-guards";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { AppRole } from "@/lib/rbac";

const dashboardRoles: readonly AppRole[] = [
  "content_curator", "catalog_admin", "warehouse_admin", "partnership_admin",
  "finance_admin", "customer_service", "super_admin", "business_owner"
];

export async function getDashboardSummaryAction() {
  const context = await getAuthorizedActionContext(dashboardRoles);
  if (!context.configured) return { ok: true as const, source: "fixture" as const, summary: null };
  if (!context.profile) return { ok: false as const, error: "Akses dashboard diperlukan." };

  try {
    const supabase = await createSupabaseServerClient();
    const [orders, books, applications, tickets] = await Promise.all([
      supabase.from("orders").select("id", { count: "exact", head: true }),
      supabase.from("books").select("id", { count: "exact", head: true }),
      supabase.from("partnership_applications").select("id", { count: "exact", head: true })
        .eq("status", "pending"),
      supabase.from("support_tickets").select("id", { count: "exact", head: true })
        .neq("status", "closed")
    ]);
    const firstError = orders.error ?? books.error ?? applications.error ?? tickets.error;
    if (firstError) return { ok: false as const, error: firstError.message };
    return {
      ok: true as const,
      source: "supabase" as const,
      summary: {
        orders: orders.count ?? 0,
        books: books.count ?? 0,
        pendingApplications: applications.count ?? 0,
        openTickets: tickets.count ?? 0
      }
    };
  } catch (error) {
    return { ok: false as const, error: getErrorMessage(error, "Ringkasan dashboard gagal dimuat.") };
  }
}
