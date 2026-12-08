import { CurationAdmin } from "@/components/dashboard/curation-admin";
import { requireDashboardRoute } from "@/lib/dashboard-access";

export default async function CurationPage() {
  await requireDashboardRoute("/dashboard/curation");
  return <CurationAdmin />;
}
