import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { getRequestDashboardRole } from "@/lib/dashboard-layout-data";

export default async function DashboardLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  const { role, roleSwitcherEnabled } = await getRequestDashboardRole();
  if (role === "guest") redirect("/akses-ditolak?reason=guest");
  return (
    <DashboardShell role={role} roleSwitcherEnabled={roleSwitcherEnabled}>
      {children}
    </DashboardShell>
  );
}
