import { PartnershipAdmin } from "@/components/dashboard/partnership-admin";
import { requireDashboardRoute } from "@/lib/dashboard-access";

export default async function PartnershipsPage() {
  await requireDashboardRoute("/dashboard/partnerships");
  return <PartnershipAdmin />;
}
