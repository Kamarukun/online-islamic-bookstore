import { redirect } from "next/navigation";
import { requireDashboardRoute } from "@/lib/dashboard-access";

export default async function DashboardIndex() {
  await requireDashboardRoute("/dashboard");
  redirect("/dashboard/analytics");
}
