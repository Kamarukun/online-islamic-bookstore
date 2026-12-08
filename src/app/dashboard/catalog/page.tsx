import { CatalogAdmin } from "@/components/dashboard/catalog-admin";
import { requireDashboardRoute } from "@/lib/dashboard-access";

export default async function CatalogPage() {
  await requireDashboardRoute("/dashboard/catalog");
  return <CatalogAdmin />;
}
