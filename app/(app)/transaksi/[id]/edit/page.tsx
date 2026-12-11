import { notFound, redirect } from "next/navigation";
import { getAcara, getTransaksiById } from "@/lib/data";
import { getViewer } from "@/lib/auth";
import { Card } from "@/components/ui";
import { todayIso } from "@/lib/form";
import { updateTransaksi } from "../../actions";
import { TransaksiForm } from "../../transaksi-form";

export const metadata = { title: "Ubah transaksi · Keuangan BEM" };

export default async function EditTransaksiPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const viewer = await getViewer();
  if (viewer?.role !== "bendahara") redirect("/transaksi");

  const [transaksi, acara] = await Promise.all([getTransaksiById(id), getAcara()]);
  if (!transaksi) notFound();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Ubah transaksi</h1>
        <p className="mt-1 text-sm text-slate-500">Perbaiki catatan jika ada kesalahan input.</p>
      </header>

      <Card>
        <TransaksiForm
          action={updateTransaksi.bind(null, transaksi.id)}
          acara={acara}
          today={todayIso()}
          defaults={{
            tanggal: transaksi.tanggal,
            keterangan: transaksi.keterangan,
            kategori: transaksi.kategori,
            nominal: transaksi.nominal,
            event_id: transaksi.event_id,
          }}
          submitLabel="Simpan perubahan"
          onCancelHref="/transaksi"
        />
      </Card>
    </div>
  );
}
