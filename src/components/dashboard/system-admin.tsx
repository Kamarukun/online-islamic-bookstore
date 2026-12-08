"use client";

import { useCallback, useState } from "react";
import { APP_ROLES, ROLE_LABELS, type AppRole } from "@/lib/rbac";
import { userFixtures } from "@/features/dashboard/mock-data";
import { DataTable, type DataTableColumn } from "./data-table";
import { ConfirmModal } from "./confirm-modal";
import { PageHeading } from "./page-heading";
import { Toast, type ToastMessage } from "./toast";

type SystemUser = Omit<(typeof userFixtures)[number], "role"> & { role: AppRole };
type Activity = { id: string; actor: string; action: string; time: string };
const assignableRoles = APP_ROLES.filter((role) => role !== "guest");

export function SystemAdmin() {
  const [users, setUsers] = useState<SystemUser[]>(() => [...userFixtures]);
  const [draftRoles, setDraftRoles] = useState<Record<string, AppRole>>({});
  const [pendingChange, setPendingChange] = useState<{ userId: string; role: AppRole } | null>(null);
  const [activities, setActivities] = useState<Activity[]>([
    { id: "LOG-401", actor: "Super Admin", action: "Membuka ringkasan aktivitas", time: "Hari ini, 09.42" },
    { id: "LOG-400", actor: "Finance Admin", action: "Meninjau pembayaran PAY-2408", time: "Hari ini, 09.18" },
    { id: "LOG-399", actor: "Catalog Admin", action: "Memperbarui metadata fixture", time: "Kemarin, 16.30" }
  ]);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const dismissToast = useCallback(() => setToast(null), []);

  function applyRoleChange() {
    if (!pendingChange) return;
    const change = pendingChange;
    const user = users.find((item) => item.id === change.userId);
    if (!user) {
      setPendingChange(null);
      setToast({ message: "Pengguna fixture tidak ditemukan.", tone: "info" });
      return;
    }
    setUsers((current) => current.map((item) => item.id === change.userId ? { ...item, role: change.role } : item));
    setDraftRoles((current) => ({ ...current, [change.userId]: change.role }));
    setActivities((current) => [{
      id: `LOG-${Date.now()}`,
      actor: "Super Admin (simulasi)",
      action: `Role ${user.name}: ${ROLE_LABELS[change.role]}`,
      time: "Baru saja"
    }, ...current]);
    setPendingChange(null);
    setToast({ message: "[MOCK DATA] Role fixture diperbarui; tidak ada perubahan pada profil Supabase." });
  }

  const columns: DataTableColumn<SystemUser>[] = [
    { key: "name", header: "Pengguna", render: (user) => <span>{user.name}<br /><span className="text-xs text-charcoal/50">{user.email}</span></span> },
    { key: "role", header: "Role", render: (user) => (
      <select
        aria-label={`Role untuk ${user.name}`}
        value={draftRoles[user.id] ?? user.role}
        onChange={(event) => setDraftRoles((current) => ({ ...current, [user.id]: event.target.value as AppRole }))}
        className="max-w-48 rounded-lg border border-charcoal/15 bg-white px-2 py-1.5 text-xs"
      >
        {assignableRoles.map((role) => <option key={role} value={role}>{ROLE_LABELS[role]}</option>)}
      </select>
    ) },
    { key: "status", header: "Status" }
  ];
  const pendingUser = users.find((user) => user.id === pendingChange?.userId);

  return (
    <>
      <PageHeading eyebrow="[MOCK DATA]" title="Manajemen sistem" description="Pengelolaan role pengguna dan log aktivitas administratif. Seluruh akun dan perubahan merupakan fixture lokal; role guest tidak dapat ditetapkan pada profil." />
      <h3 className="mb-3 font-bold">Role pengguna</h3>
      <DataTable<SystemUser>
        rows={users}
        columns={columns}
        searchPlaceholder="Cari nama, email, atau role"
        actions={(user) => (
          <button
            type="button"
            disabled={(draftRoles[user.id] ?? user.role) === user.role}
            onClick={() => setPendingChange({ userId: user.id, role: draftRoles[user.id] ?? user.role })}
            className="rounded-md bg-emerald px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-40"
          >
            Terapkan
          </button>
        )}
      />
      <section className="mt-6 rounded-2xl border border-charcoal/10 bg-white p-5 shadow-card">
        <div className="flex items-start justify-between gap-3"><div><h3 className="font-bold">Log aktivitas</h3><p className="mt-1 text-xs text-charcoal/55">Contoh jejak tindakan administratif.</p></div><span className="rounded-full bg-cream px-3 py-1 text-[11px] font-semibold text-emerald">[MOCK DATA]</span></div>
        <ol className="mt-4 divide-y divide-charcoal/10">
          {activities.map((activity) => (
            <li key={activity.id} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-sm"><strong className="font-semibold">{activity.actor}</strong><span className="text-charcoal/65"> · {activity.action}</span></span>
              <span className="shrink-0 text-xs text-charcoal/45">{activity.time}</span>
            </li>
          ))}
        </ol>
      </section>
      <ConfirmModal
        open={Boolean(pendingChange)}
        title="Terapkan perubahan role?"
        description={pendingUser && pendingChange ? `${pendingUser.name} akan ditampilkan sebagai ${ROLE_LABELS[pendingChange.role]} pada fixture. Perubahan akses nyata memerlukan server-side admin action dan kebijakan database.` : "Perubahan hanya untuk fixture."}
        confirmLabel="Terapkan di fixture"
        onClose={() => setPendingChange(null)}
        onConfirm={applyRoleChange}
      />
      <Toast toast={toast} onDismiss={dismissToast} />
    </>
  );
}
