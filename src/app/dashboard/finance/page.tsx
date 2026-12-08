import { FinanceAdmin } from "@/components/dashboard/finance-admin";
import { requireDashboardRoute } from "@/lib/dashboard-access";

export default async function FinancePage() {
  await requireDashboardRoute("/dashboard/finance");
  return <FinanceAdmin />;
}
