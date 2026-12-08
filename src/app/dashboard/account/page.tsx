import { CustomerAccount } from "@/components/dashboard/customer-account";
import { requireDashboardRoute } from "@/lib/dashboard-access";

export default async function AccountPage() {
  const { role } = await requireDashboardRoute("/dashboard/account");
  return <CustomerAccount role={role} />;
}
