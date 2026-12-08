"use client";

import { Search } from "lucide-react";
import { useMemo, useState } from "react";

export type DataTableColumn<Row> = {
  key: keyof Row | string;
  header: string;
  render?: (row: Row) => React.ReactNode;
};

export function DataTable<Row extends { id: string; status?: string }>({
  rows,
  columns,
  searchPlaceholder = "Cari data...",
  loading = false,
  emptyMessage = "Belum ada data untuk ditampilkan.",
  pageSize = 6,
  actions
}: {
  rows: Row[];
  columns: DataTableColumn<Row>[];
  searchPlaceholder?: string;
  loading?: boolean;
  emptyMessage?: string;
  pageSize?: number;
  actions?: (row: Row) => React.ReactNode;
}) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(0);
  const statuses = useMemo(
    () => [...new Set(rows.map((row) => row.status).filter((status): status is string => Boolean(status)))],
    [rows]
  );
  const filtered = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase();
    return rows.filter((row) => {
      const matchesStatus = statusFilter === "all" || row.status === statusFilter;
      const matchesQuery = !normalized || columns.some((column) => {
        const value = column.render
          ? String(row[column.key as keyof Row] ?? "")
          : String(row[column.key as keyof Row] ?? "");
        return value.toLocaleLowerCase().includes(normalized);
      });
      return matchesStatus && matchesQuery;
    });
  }, [columns, query, rows, statusFilter]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const activePage = Math.min(page, pageCount - 1);
  const visibleRows = filtered.slice(activePage * pageSize, (activePage + 1) * pageSize);

  return (
    <section className="overflow-hidden rounded-2xl border border-charcoal/10 bg-white shadow-card">
      <div className="flex flex-col gap-3 border-b border-charcoal/10 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-charcoal/40" />
          <input
            value={query}
            onChange={(event) => { setQuery(event.target.value); setPage(0); }}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="w-full rounded-lg border border-charcoal/15 py-2 pl-9 pr-3 text-sm outline-none focus:border-emerald"
          />
        </div>
        {statuses.length > 0 && (
          <label className="flex items-center gap-2 text-xs text-charcoal/60">
            Status
            <select
              value={statusFilter}
              onChange={(event) => { setStatusFilter(event.target.value); setPage(0); }}
              className="rounded-lg border border-charcoal/15 bg-white px-3 py-2 text-sm text-charcoal outline-none focus:border-emerald"
            >
              <option value="all">Semua</option>
              {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
            </select>
          </label>
        )}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-left text-sm">
          <thead className="bg-cream/70 text-xs uppercase tracking-wide text-charcoal/60">
            <tr>
              {columns.map((column) => <th key={String(column.key)} className="px-4 py-3 font-semibold">{column.header}</th>)}
              {actions && <th className="px-4 py-3 font-semibold">Aksi</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-charcoal/10">
            {loading ? (
              Array.from({ length: 4 }, (_, index) => (
                <tr key={index} aria-label="Memuat data">
                  {columns.map((column) => <td key={String(column.key)} className="px-4 py-4"><span className="block h-4 animate-pulse rounded bg-charcoal/10" /></td>)}
                  {actions && <td className="px-4 py-4"><span className="block h-7 w-16 animate-pulse rounded bg-charcoal/10" /></td>}
                </tr>
              ))
            ) : visibleRows.length === 0 ? (
              <tr><td colSpan={columns.length + (actions ? 1 : 0)} className="px-4 py-12 text-center text-sm text-charcoal/55">{emptyMessage}</td></tr>
            ) : visibleRows.map((row) => (
              <tr key={row.id} className="hover:bg-paper">
                {columns.map((column) => (
                  <td key={String(column.key)} className="px-4 py-3.5 text-charcoal/80">
                    {column.render ? column.render(row) : String(row[column.key as keyof Row] ?? "—")}
                  </td>
                ))}
                {actions && <td className="px-4 py-3.5">{actions(row)}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!loading && (
        <div className="flex items-center justify-between border-t border-charcoal/10 px-4 py-3 text-xs text-charcoal/55">
          <span>{filtered.length ? `${activePage * pageSize + 1}–${Math.min((activePage + 1) * pageSize, filtered.length)} dari ${filtered.length}` : "0 data"}</span>
          <div className="flex gap-2">
            <button type="button" disabled={activePage === 0} onClick={() => setPage((value) => Math.max(0, value - 1))} className="rounded-md border border-charcoal/15 px-3 py-1.5 disabled:opacity-40">Sebelumnya</button>
            <button type="button" disabled={activePage + 1 >= pageCount} onClick={() => setPage((value) => Math.min(pageCount - 1, value + 1))} className="rounded-md border border-charcoal/15 px-3 py-1.5 disabled:opacity-40">Berikutnya</button>
          </div>
        </div>
      )}
    </section>
  );
}
