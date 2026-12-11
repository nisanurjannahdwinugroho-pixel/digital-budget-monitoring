import Link from "next/link";
import { getViewer } from "@/lib/auth";
import { getAcara, getAnggaran, getTransaksi } from "@/lib/data";
import { buildSummary } from "@/lib/summary";
import { Card, EmptyState, secondaryButtonClass } from "@/components/ui";
import { formatRupiah, formatTanggal } from "@/lib/form";
import { AcaraDelete, AcaraForm } from "./acara-form";

export const metadata = { title: "Acara · Keuangan BEM" };

export default async function AcaraPage() {
  const [viewer, acara, anggaran, transaksi] = await Promise.all([
    getViewer(),
    getAcara(),
    getAnggaran(),
    getTransaksi(),
  ]);
  const canEdit = viewer?.role === "bendahara";
  const summary = buildSummary(acara, anggaran, transaksi);
  const perAcara = new Map(summary.perAcara.map((s) => [s.eventId, s]));

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Acara</h1>
        <p className="mt-1 text-sm text-slate-500">
          Setiap acara punya anggaran dan pengeluaran sendiri. Pilih acara saat menambah anggaran atau transaksi.
        </p>
      </header>

      {canEdit && (
        <Card title="Tambah acara" description="Buat kegiatan BEM baru untuk dipantau.">
          <AcaraForm />
        </Card>
      )}

      <Card title="Daftar acara">
        {acara.length === 0 ? (
          <EmptyState>Belum ada acara. Tambahkan acara pertama untuk memisahkan anggarannya.</EmptyState>
        ) : (
          <ul className="divide-y divide-slate-100">
            {acara.map((a) => {
              const s = perAcara.get(a.id);
              return (
                <li key={a.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900">{a.nama}</p>
                    <p className="text-sm text-slate-500">
                      {formatTanggal(a.tanggal)}
                      {a.deskripsi ? ` · ${a.deskripsi}` : ""}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
                    <div>
                      <p className="text-xs uppercase tracking-wide text-slate-400">Dana</p>
                      <p className="font-medium text-slate-800">{formatRupiah(s?.dana ?? 0)}</p>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-wide text-slate-400">Keluar</p>
                      <p className="font-medium text-slate-800">{formatRupiah(s?.pengeluaran ?? 0)}</p>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-wide text-slate-400">Sisa</p>
                      <p className={`font-semibold ${(s?.sisa ?? 0) < 0 ? "text-rose-600" : "text-emerald-700"}`}>
                        {formatRupiah(s?.sisa ?? 0)}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <Link href={`/transaksi?acara=${a.id}`} className={secondaryButtonClass}>
                        Lihat transaksi
                      </Link>
                      {canEdit && <AcaraDelete id={a.id} nama={a.nama} />}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </div>
  );
}
