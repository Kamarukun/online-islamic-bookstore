import { monthlyRevenue } from "@/features/dashboard/mock-data";

export function MockRevenueChart() {
  const maximum = Math.max(...monthlyRevenue.map((point) => point.amount));
  return (
    <section className="rounded-2xl border border-charcoal/10 bg-white p-5 shadow-card sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="font-bold text-charcoal">Tren omzet</h3>
          <p className="mt-1 text-xs text-charcoal/55">Omzet bulanan (juta rupiah)</p>
        </div>
        <span className="rounded-full bg-cream px-3 py-1 text-xs font-semibold text-emerald">6 bulan terakhir</span>
      </div>
      <div className="mt-7 flex h-48 items-end justify-around gap-3 border-b border-charcoal/10 px-2">
        {monthlyRevenue.map((point) => (
          <div key={point.month} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
            <span className="text-[10px] text-charcoal/50">{point.amount}</span>
            <div
              role="img"
              aria-label={`Omzet ${point.month}: Rp ${point.amount} juta`}
              className={`w-full max-w-12 rounded-t-lg ${point.month === "Jun" ? "bg-emerald" : "bg-emerald/35"}`}
              style={{ height: `${Math.max(14, (point.amount / maximum) * 70)}%` }}
            />
            <span className="text-[11px] text-charcoal/55">{point.month}</span>
          </div>
        ))}
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-paper p-3">
          <p className="text-xs text-charcoal/55">Pengiriman reguler</p>
          <p className="mt-1 font-bold text-emerald">72%</p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-charcoal/10"><div className="h-full w-[72%] rounded-full bg-emerald" /></div>
        </div>
        <div className="rounded-xl bg-paper p-3">
          <p className="text-xs text-charcoal/55">Kargo berat</p>
          <p className="mt-1 font-bold text-gold">28%</p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-charcoal/10"><div className="h-full w-[28%] rounded-full bg-gold" /></div>
        </div>
      </div>
    </section>
  );
}
