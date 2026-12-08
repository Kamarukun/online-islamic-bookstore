import { ArrowUpRight } from "lucide-react";

export function KpiCard({
  label,
  value,
  change,
  note,
  icon
}: {
  label: string;
  value: string;
  change: string;
  note: string;
  icon: React.ReactNode;
}) {
  return (
    <article className="rounded-2xl border border-charcoal/10 bg-white p-5 shadow-card">
      <div className="flex items-start justify-between">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald/10 text-emerald">{icon}</span>
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald/10 px-2.5 py-1 text-[11px] font-semibold text-emerald"><ArrowUpRight size={13} />{change}</span>
      </div>
      <p className="mt-4 text-sm text-charcoal/55">{label}</p>
      <p className="mt-1 text-2xl font-bold tracking-tight text-charcoal">{value}</p>
      <p className="mt-1 text-xs text-charcoal/45">{note}</p>
    </article>
  );
}
