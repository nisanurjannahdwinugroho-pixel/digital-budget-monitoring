import Link from "next/link";
import { getAcara, getTransaksi } from "@/lib/data";
import { getViewer } from "@/lib/auth";
import { Card, EmptyState, secondaryButtonClass } from "@/components/ui";
import { DeleteButton } from "@/components/delete-button";
import { formatRupiah, formatTanggal, todayIso } from "@/lib/form";
import { createTransaksi, deleteTransaksi } from "./actions";
import { TransaksiForm } from "./transaksi-form";

export const metadata = { title: "Transaksi · Keuangan BEM" };

export default async function TransaksiPage({
  searchParams,
}: {
  searchParams: Promise<{ acara?: string }>;
}) {
  const { acara: acaraFilter } = await searchParams;
  const [viewer, acara, transaksi] = await Promise.all([
    getViewer(),
    getAcara(),
    getTransaksi(acaraFilter),
  ]);
  const canEdit = viewer?.role === "bendahara";
  const total = transaksi.reduce((acc, t) => acc + t.nominal, 0);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Transaksi</h1>
        <p className="mt-1 text-sm text-slate-500">Catat dan pantau uang keluar untuk kebutuhan acara.</p>
      </header>

      {canEdit && (
        <Card title="Tambah transaksi" description="Pengeluaran baru dari kas.">
          <TransaksiForm
            action={createTransaksi}
            acara={acara}
            today={todayIso()}
            submitLabel="Simpan transaksi"
            resetOnSuccess
          />
        </Card>
      )}

      <Card
        title="Riwayat transaksi"
        description={`${transaksi.length} transaksi · total ${formatRupiah(total)}`}
        action={
          <form className="flex items-end gap-2">
            <div>
              <label htmlFor="filter-acara" className="sr-only">
                Filter acara
              </label>
              <select
                id="filter-acara"
                name="acara"
                defaultValue={acaraFilter ?? ""}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              >
                <option value="">Semua acara</option>
                <option value="umum">Kas umum</option>
                {acara.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.nama}
                  </option>
                ))}
              </select>
            </div>
            <button type="submit" className={secondaryButtonClass}>
              Terapkan
            </button>
          </form>
        }
      >
        {transaksi.length === 0 ? (
          <EmptyState>Belum ada transaksi untuk filter ini.</EmptyState>
        ) : (
          <div className="-mx-5 overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-2 font-medium">Tanggal</th>
                  <th className="px-5 py-2 font-medium">Keterangan</th>
                  <th className="px-5 py-2 font-medium">Kategori</th>
                  <th className="px-5 py-2 font-medium">Acara</th>
                  <th className="px-5 py-2 text-right font-medium">Nominal</th>
                  {canEdit && <th className="px-5 py-2 text-right font-medium">Aksi</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transaksi.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50/60">
                    <td className="whitespace-nowrap px-5 py-3 text-slate-600">{formatTanggal(t.tanggal)}</td>
                    <td className="px-5 py-3 text-slate-900">{t.keterangan}</td>
                    <td className="whitespace-nowrap px-5 py-3">
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                        {t.kategori}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-slate-600">{t.events?.nama ?? "Kas umum"}</td>
                    <td className="whitespace-nowrap px-5 py-3 text-right font-medium text-rose-600">
                      -{formatRupiah(t.nominal)}
                    </td>
                    {canEdit && (
                      <td className="whitespace-nowrap px-5 py-3 text-right">
                        <div className="flex items-center justify-end gap-4">
                          <Link href={`/transaksi/${t.id}/edit`} className="text-sm font-medium text-indigo-600 hover:text-indigo-500">
                            Ubah
                          </Link>
                          <form action={deleteTransaksi.bind(null, t.id)}>
                            <DeleteButton message={`Hapus transaksi "${t.keterangan}"?`} />
                          </form>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
