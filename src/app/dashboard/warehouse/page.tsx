import { WarehouseAdmin } from "@/components/dashboard/warehouse-admin";
import { requireDashboardRoute } from "@/lib/dashboard-access";

export default async function WarehousePage() {
  await requireDashboardRoute("/dashboard/warehouse");
  return <WarehouseAdmin />;
}
