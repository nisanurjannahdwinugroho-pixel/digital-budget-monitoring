import type { Acara, Anggaran, Transaksi } from "@/lib/types";

export type EventSummary = {
  /** null = kas umum (tidak terkait acara). */
  eventId: string | null;
  nama: string;
  dana: number;
  pengeluaran: number;
  sisa: number;
  persenTerpakai: number;
};

export type Summary = {
  totalAnggaran: number;
  totalPengeluaran: number;
  sisaKas: number;
  perAcara: EventSummary[];
};

/** Menghitung total dan rincian per acara dari data mentah. Murni, tanpa efek samping. */
export function buildSummary(
  acara: Acara[],
  anggaran: Pick<Anggaran, "jumlah" | "event_id">[],
  transaksi: Pick<Transaksi, "nominal" | "event_id">[],
): Summary {
  const totalAnggaran = sum(anggaran.map((a) => a.jumlah));
  const totalPengeluaran = sum(transaksi.map((t) => t.nominal));

  const groups = new Map<string | null, { dana: number; pengeluaran: number }>();
  const ensure = (id: string | null) => {
    if (!groups.has(id)) groups.set(id, { dana: 0, pengeluaran: 0 });
    return groups.get(id)!;
  };

  for (const a of anggaran) ensure(a.event_id).dana += a.jumlah;
  for (const t of transaksi) ensure(t.event_id).pengeluaran += t.nominal;

  const namaById = new Map(acara.map((a) => [a.id, a.nama]));
  // Acara tanpa transaksi/anggaran tetap ditampilkan, urutan sesuai daftar acara.
  for (const a of acara) ensure(a.id);

  const perAcara: EventSummary[] = [...groups.entries()]
    .map(([eventId, g]) => ({
      eventId,
      nama: eventId === null ? "Kas umum" : (namaById.get(eventId) ?? "Acara"),
      dana: g.dana,
      pengeluaran: g.pengeluaran,
      sisa: g.dana - g.pengeluaran,
      persenTerpakai: g.dana > 0 ? Math.min(100, Math.round((g.pengeluaran / g.dana) * 100)) : 0,
    }))
    .sort((a, b) => {
      if (a.eventId === null) return -1;
      if (b.eventId === null) return 1;
      return a.nama.localeCompare(b.nama, "id");
    });

  return {
    totalAnggaran,
    totalPengeluaran,
    sisaKas: totalAnggaran - totalPengeluaran,
    perAcara,
  };
}

function sum(values: number[]): number {
  return values.reduce((acc, v) => acc + v, 0);
}
