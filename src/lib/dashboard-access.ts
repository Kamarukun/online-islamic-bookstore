import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { canAccessPath } from "@/lib/rbac";
import { getCurrentDashboardRole } from "@/lib/supabase/dashboard-auth";

function getRequestHostname(host: string | null): string {
  if (!host) return "";
  try {
    return new URL(`http://${host}`).hostname.replace(/^\[|\]$/g, "");
  } catch {
    return "";
  }
}

export async function requireDashboardRoute(pathname: string) {
  const requestHeaders = await headers();
  const hostname = getRequestHostname(
    requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host")
  );
  const role = await getCurrentDashboardRole(hostname);
  if (!canAccessPath(role, pathname)) {
    redirect("/akses-ditolak?reason=role");
  }
  return { role, hostname };
}
