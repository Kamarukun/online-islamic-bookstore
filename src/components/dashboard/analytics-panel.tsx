import { BookOpenCheck, Coins, PackageCheck, WalletCards } from "lucide-react";
import { KpiCard } from "./kpi-card";
import { MockRevenueChart } from "./mock-chart";
import { PageHeading } from "./page-heading";
import { dashboardKpis, MOCK_DATA_LABEL } from "@/features/dashboard/mock-data";

const icons = [WalletCards, PackageCheck, BookOpenCheck, Coins];

export function AnalyticsPanel() {
  return (
    <>
      <PageHeading
        eyebrow={MOCK_DATA_LABEL}
        title="Ringkasan bisnis"
        description="Gambaran operasional toko buku, pembayaran, loyalitas, dan pengiriman. Data ini merupakan fixture demonstrasi, bukan laporan produksi."
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {dashboardKpis.map((item, index) => {
          const Icon = icons[index];
          return <KpiCard key={item.label} {...item} icon={<Icon size={20} />} />;
        })}
      </div>
      <div className="mt-5 grid gap-5 xl:grid-cols-[1.4fr_1fr]">
        <MockRevenueChart />
        <section className="rounded-2xl border border-charcoal/10 bg-white p-5 shadow-card sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="font-bold">Aktivitas operasional</h3>
              <p className="mt-1 text-xs text-charcoal/55">Ringkasan contoh untuk pemilik bisnis</p>
            </div>
            <span className="rounded-full bg-cream px-3 py-1 text-[11px] font-semibold text-emerald">[MOCK DATA]</span>
          </div>
          <div className="mt-5 space-y-3">
            {[
              ["Pesanan menunggu packing", "18 pesanan"],
              ["Pengajuan mitra baru", "7 pengajuan"],
              ["Tiket pelanggan terbuka", "12 tiket"],
              ["DP jatuh tempo pekan ini", "Rp 8.450.000"]
            ].map(([label, value]) => (
              <div key={label} className="flex items-center justify-between gap-3 rounded-xl bg-paper px-4 py-3">
                <span className="text-sm text-charcoal/70">{label}</span>
                <span className="shrink-0 text-sm font-bold text-charcoal">{value}</span>
              </div>
            ))}
          </div>
          <div className="mt-5 rounded-xl border border-gold/30 bg-cream/60 p-4">
            <p className="text-sm font-semibold text-emerald">Catatan sumber data</p>
            <p className="mt-1 text-xs leading-5 text-charcoal/60">Grafik dan KPI hanya data fixture lokal. Belum tersambung ke Supabase atau sistem pelaporan keuangan.</p>
          </div>
        </section>
      </div>
    </>
  );
}
