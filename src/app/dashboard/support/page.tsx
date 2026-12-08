import { SupportDesk } from "@/components/dashboard/support-desk";
import { requireDashboardRoute } from "@/lib/dashboard-access";

export default async function SupportPage() {
  await requireDashboardRoute("/dashboard/support");
  return <SupportDesk />;
}
