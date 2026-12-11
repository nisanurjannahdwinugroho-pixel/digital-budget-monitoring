import Link from "next/link";
import { getAcara, getAnggaran, getTransaksi } from "@/lib/data";
import { buildSummary } from "@/lib/summary";
import { Card, EmptyState, PageHeader, secondaryButtonClass } from "@/components/ui";
import { formatRupiah, formatTanggal } from "@/lib/form";

export const metadata = { title: "Dashboard · Keuangan BEM" };

export default async function DashboardPage() {
  const [acara, anggaran, transaksi] = await Promise.all([getAcara(), getAnggaran(), getTransaksi()]);
  const summary = buildSummary(acara, anggaran, transaksi);
  const terbaru = transaksi.slice(0, 5);
  const minus = summary.sisaKas < 0;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Ringkasan"
        title="Dashboard keuangan"
        description="Ringkasan kas BEM dan pemakaian anggaran per acara."
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <div
          className={`relative overflow-hidden rounded-2xl p-6 text-white shadow-lg lg:col-span-1 ${
            minus
              ? "bg-gradient-to-br from-rose-500 to-rose-700 shadow-rose-900/20"
              : "bg-gradient-to-br from-brand-500 via-brand-600 to-brand-800 shadow-brand-900/25"
          }`}
        >
          <svg
            viewBox="0 0 200 200"
            className="pointer-events-none absolute -right-10 -top-10 h-56 w-56 opacity-15"
            fill="none"
            stroke="currentColor"
            strokeWidth={14}
            aria-hidden="true"
          >
            <circle cx="100" cy="100" r="80" />
          </svg>
          <p className="text-sm font-medium text-white/80">Sisa kas</p>
          <p className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">{formatRupiah(summary.sisaKas)}</p>
          <p className="mt-2 text-sm text-white/75">
            {minus ? "Pengeluaran melebihi anggaran" : "Saldo tersedia saat ini"}
          </p>
        </div>

        <StatCard
          label="Total anggaran"
          value={formatRupiah(summary.totalAnggaran)}
          hint="Seluruh dana masuk"
          tone="brand"
        />
        <StatCard
          label="Total pengeluaran"
          value={formatRupiah(summary.totalPengeluaran)}
          hint="Seluruh uang keluar"
          tone="rose"
        />
      </div>

      <Card
        title="Monitoring per acara"
        description="Anggaran dipisahkan untuk tiap kegiatan. Kas umum mencakup dana yang tidak terkait acara."
        action={
          <Link href="/acara" className={secondaryButtonClass}>
            Kelola acara
          </Link>
        }
      >
        {summary.perAcara.length === 0 ? (
          <EmptyState>Belum ada data. Mulai dengan menambahkan acara atau anggaran.</EmptyState>
        ) : (
          <ul className="divide-y divide-slate-100">
            {summary.perAcara.map((s) => {
              const over = s.sisa < 0;
              return (
                <li key={s.eventId ?? "umum"} className="py-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-medium text-slate-900">{s.nama}</p>
                    <p className="text-sm text-slate-500">
                      Dana {formatRupiah(s.dana)} · Keluar {formatRupiah(s.pengeluaran)} ·{" "}
                      <span className={over ? "font-semibold text-rose-600" : "font-semibold text-emerald-700"}>
                        Sisa {formatRupiah(s.sisa)}
                      </span>
                    </p>
                  </div>
                  <div
                    className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100"
                    role="progressbar"
                    aria-label={`Pemakaian anggaran ${s.nama}`}
                    aria-valuenow={s.persenTerpakai}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <div
                      className={`h-full rounded-full ${over || s.persenTerpakai >= 90 ? "bg-rose-500" : "bg-brand-500"}`}
                      style={{ width: `${s.persenTerpakai}%` }}
                    />
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    {s.dana > 0 ? `${s.persenTerpakai}% anggaran terpakai` : "Belum ada dana masuk"}
                  </p>
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      <Card
        title="Transaksi terbaru"
        action={
          <Link href="/transaksi" className="text-sm font-medium text-brand-600 hover:text-brand-500">
            Lihat semua →
          </Link>
        }
      >
        {terbaru.length === 0 ? (
          <EmptyState>Belum ada transaksi.</EmptyState>
        ) : (
          <ul className="divide-y divide-slate-100">
            {terbaru.map((t) => (
              <li key={t.id} className="flex items-center justify-between gap-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-900">{t.keterangan}</p>
                  <p className="text-xs text-slate-500">
                    {formatTanggal(t.tanggal)} · {t.kategori} · {t.events?.nama ?? "Kas umum"}
                  </p>
                </div>
                <p className="whitespace-nowrap text-sm font-semibold text-rose-600">-{formatRupiah(t.nominal)}</p>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

function StatCard({
  label,
  value,
  hint,
  tone,
}: {
  label: string;
  value: string;
  hint: string;
  tone: "brand" | "rose";
}) {
  const dot = tone === "brand" ? "bg-brand-500" : "bg-rose-500";
  return (
    <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div className="flex items-center gap-2">
        <span className={`h-2 w-2 rounded-full ${dot}`} aria-hidden="true" />
        <p className="text-sm font-medium text-slate-500">{label}</p>
      </div>
      <div>
        <p className="mt-4 text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">{value}</p>
        <p className="mt-1.5 text-xs text-slate-400">{hint}</p>
      </div>
    </div>
  );
}
