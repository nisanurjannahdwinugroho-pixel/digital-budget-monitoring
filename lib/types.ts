export const KATEGORI = [
  "Konsumsi",
  "Perlengkapan",
  "Transportasi",
  "Publikasi",
  "Sewa Tempat",
  "Honor",
  "Lainnya",
] as const;

export type Kategori = (typeof KATEGORI)[number];

export type Acara = {
  id: string;
  nama: string;
  deskripsi: string | null;
  tanggal: string | null;
};

export type Anggaran = {
  id: string;
  tanggal: string;
  keterangan: string;
  jumlah: number;
  event_id: string | null;
  events: { nama: string } | null;
};

export type Transaksi = {
  id: string;
  tanggal: string;
  keterangan: string;
  kategori: Kategori;
  nominal: number;
  event_id: string | null;
  events: { nama: string } | null;
};

/** Bentuk hasil Server Action untuk ditampilkan di form (useActionState). */
export type ActionState = { error?: string; success?: string } | null;
