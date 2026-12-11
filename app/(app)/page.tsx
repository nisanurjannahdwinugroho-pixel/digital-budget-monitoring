import Link from "next/link";
import { getAcara, getAnggaran, getTransaksi } from "@/lib/data";
import { buildSummary } from "@/lib/summary";
import { Card, EmptyState, secondaryButtonClass } from "@/components/ui";
import { formatRupiah, formatTanggal } from "@/lib/form";

export const metadata = { title: "Dashboard · Keuangan BEM" };

export default async function DashboardPage() {
  const [acara, anggaran, transaksi] = await Promise.all([getAcara(), getAnggaran(), getTransaksi()]);
  const summary = buildSummary(acara, anggaran, transaksi);
  const terbaru = transaksi.slice(0, 5);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Dashboard keuangan</h1>
        <p className="mt-1 text-sm text-slate-500">Ringkasan kas BEM dan pemakaian anggaran per acara.</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total anggaran" value={formatRupiah(summary.totalAnggaran)} tone="indigo" hint="Seluruh dana masuk" />
        <StatCard label="Total pengeluaran" value={formatRupiah(summary.totalPengeluaran)} tone="rose" hint="Seluruh uang keluar" />
        <StatCard
          label="Sisa kas"
          value={formatRupiah(summary.sisaKas)}
          tone={summary.sisaKas < 0 ? "rose" : "emerald"}
          hint={summary.sisaKas < 0 ? "Pengeluaran melebihi anggaran" : "Saldo tersedia saat ini"}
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
                      className={`h-full rounded-full ${over || s.persenTerpakai >= 90 ? "bg-rose-500" : "bg-indigo-500"}`}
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
          <Link href="/transaksi" className="text-sm font-medium text-indigo-600 hover:text-indigo-500">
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
  tone: "indigo" | "rose" | "emerald";
}) {
  const accent = {
    indigo: "bg-indigo-500",
    rose: "bg-rose-500",
    emerald: "bg-emerald-500",
  }[tone];
  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <span className={`absolute inset-y-0 left-0 w-1 ${accent}`} aria-hidden="true" />
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">{value}</p>
      <p className="mt-1 text-xs text-slate-400">{hint}</p>
    </div>
  );
}
