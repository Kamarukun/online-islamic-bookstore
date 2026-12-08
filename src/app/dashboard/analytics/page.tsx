import { AnalyticsPanel } from "@/components/dashboard/analytics-panel";
import { requireDashboardRoute } from "@/lib/dashboard-access";

export default async function AnalyticsPage() {
  await requireDashboardRoute("/dashboard/analytics");
  return <AnalyticsPanel />;
}
