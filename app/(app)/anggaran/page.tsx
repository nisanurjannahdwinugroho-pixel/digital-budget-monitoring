import { getAcara, getAnggaran } from "@/lib/data";
import { getViewer } from "@/lib/auth";
import { Card, EmptyState } from "@/components/ui";
import { DeleteButton } from "@/components/delete-button";
import { formatRupiah, formatTanggal, todayIso } from "@/lib/form";
import { deleteAnggaran } from "./actions";
import { AnggaranForm } from "./anggaran-form";

export const metadata = { title: "Anggaran · Keuangan BEM" };

export default async function AnggaranPage() {
  const [viewer, acara, anggaran] = await Promise.all([getViewer(), getAcara(), getAnggaran()]);
  const canEdit = viewer?.role === "bendahara";
  const total = anggaran.reduce((acc, a) => acc + a.jumlah, 0);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Anggaran</h1>
        <p className="mt-1 text-sm text-slate-500">Riwayat dana yang masuk ke kas BEM.</p>
      </header>

      {canEdit && (
        <Card title="Tambah anggaran" description="Catat dana baru yang masuk ke kas.">
          <AnggaranForm acara={acara} today={todayIso()} />
        </Card>
      )}

      <Card
        title="Riwayat anggaran"
        action={<p className="text-sm text-slate-500">Total: <span className="font-semibold text-slate-900">{formatRupiah(total)}</span></p>}
      >
        {anggaran.length === 0 ? (
          <EmptyState>Belum ada anggaran yang dicatat.</EmptyState>
        ) : (
          <div className="-mx-5 overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-2 font-medium">Tanggal</th>
                  <th className="px-5 py-2 font-medium">Keterangan</th>
                  <th className="px-5 py-2 font-medium">Acara</th>
                  <th className="px-5 py-2 text-right font-medium">Jumlah</th>
                  {canEdit && <th className="px-5 py-2 text-right font-medium">Aksi</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {anggaran.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50/60">
                    <td className="whitespace-nowrap px-5 py-3 text-slate-600">{formatTanggal(a.tanggal)}</td>
                    <td className="px-5 py-3 text-slate-900">{a.keterangan}</td>
                    <td className="px-5 py-3 text-slate-600">{a.events?.nama ?? "Kas umum"}</td>
                    <td className="whitespace-nowrap px-5 py-3 text-right font-medium text-emerald-700">
                      +{formatRupiah(a.jumlah)}
                    </td>
                    {canEdit && (
                      <td className="whitespace-nowrap px-5 py-3 text-right">
                        <form action={deleteAnggaran.bind(null, a.id)}>
                          <DeleteButton message={`Hapus anggaran "${a.keterangan}"? Saldo kas akan ikut berkurang.`} />
                        </form>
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
