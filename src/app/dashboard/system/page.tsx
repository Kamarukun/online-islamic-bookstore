import { SystemAdmin } from "@/components/dashboard/system-admin";
import { requireDashboardRoute } from "@/lib/dashboard-access";

export default async function SystemPage() {
  await requireDashboardRoute("/dashboard/system");
  return <SystemAdmin />;
}
