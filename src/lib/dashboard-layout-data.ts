import { headers } from "next/headers";
import { getCurrentDashboardRole } from "@/lib/supabase/dashboard-auth";
import { isLocalRoleSwitcherEnabled } from "@/lib/rbac";

export async function getRequestDashboardRole() {
  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host") ?? "";
  let hostname = "";
  try {
    hostname = new URL(`http://${host}`).hostname.replace(/^\[|\]$/g, "");
  } catch {
    hostname = "";
  }
  return {
    role: await getCurrentDashboardRole(hostname),
    roleSwitcherEnabled: isLocalRoleSwitcherEnabled(hostname)
  };
}
