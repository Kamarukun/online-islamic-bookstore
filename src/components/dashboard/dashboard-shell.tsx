"use client";

import type { ReactNode } from "react";
import { useState } from "react";
import type { AppRole } from "@/lib/rbac";
import { DashboardHeader } from "./dashboard-header";
import { DashboardSidebar } from "./dashboard-sidebar";

export function DashboardShell({
  role,
  roleSwitcherEnabled,
  children
}: {
  role: AppRole;
  roleSwitcherEnabled: boolean;
  children: ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-paper lg:flex">
      <DashboardSidebar role={role} open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="min-w-0 flex-1">
        <DashboardHeader
          role={role}
          roleSwitcherEnabled={roleSwitcherEnabled}
          onOpenSidebar={() => setSidebarOpen(true)}
        />
        <main className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
