import { createClient } from "@/lib/supabase/server";
import type { Acara, Anggaran, Transaksi } from "@/lib/types";

// Semua query berjalan dengan sesi pengguna, sehingga RLS di database tetap berlaku.

export async function getAcara(): Promise<Acara[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("events")
    .select("id, nama, deskripsi, tanggal")
    .order("tanggal", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function getAnggaran(): Promise<Anggaran[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("anggaran")
    .select("id, tanggal, keterangan, jumlah, event_id, events(nama)")
    .order("tanggal", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as unknown as Anggaran[];
}

export async function getTransaksi(eventId?: string): Promise<Transaksi[]> {
  const supabase = await createClient();
  let query = supabase
    .from("transaksi")
    .select("id, tanggal, keterangan, kategori, nominal, event_id, events(nama)")
    .order("tanggal", { ascending: false })
    .order("created_at", { ascending: false });

  if (eventId === "umum") query = query.is("event_id", null);
  else if (eventId) query = query.eq("event_id", eventId);

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data ?? []) as unknown as Transaksi[];
}

export async function getTransaksiById(id: string): Promise<Transaksi | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("transaksi")
    .select("id, tanggal, keterangan, kategori, nominal, event_id, events(nama)")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return (data as unknown as Transaksi) ?? null;
}
