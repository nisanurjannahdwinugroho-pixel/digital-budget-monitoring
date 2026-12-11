"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireBendahara } from "@/lib/auth";
import { getText, parseDate, parseNominal, parseOptionalUuid } from "@/lib/form";
import { createClient } from "@/lib/supabase/server";
import { KATEGORI, type ActionState } from "@/lib/types";

type Parsed =
  | { ok: true; row: { tanggal: string; keterangan: string; kategori: string; nominal: number; event_id: string | null } }
  | { ok: false; error: string };

function parseTransaksi(formData: FormData): Parsed {
  const tanggal = parseDate(getText(formData, "tanggal"));
  const keterangan = getText(formData, "keterangan");
  const kategori = getText(formData, "kategori");
  const nominal = parseNominal(getText(formData, "nominal"));
  const eventId = parseOptionalUuid(getText(formData, "event_id"));

  if (!tanggal) return { ok: false, error: "Tanggal tidak valid." };
  if (!keterangan) return { ok: false, error: "Keterangan wajib diisi." };
  if (!(KATEGORI as readonly string[]).includes(kategori)) return { ok: false, error: "Kategori tidak valid." };
  if (nominal === null) return { ok: false, error: "Nominal harus bilangan bulat lebih dari 0." };
  if (eventId === undefined) return { ok: false, error: "Acara tidak valid." };

  return { ok: true, row: { tanggal, keterangan, kategori, nominal, event_id: eventId } };
}

export async function createTransaksi(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const auth = await requireBendahara();
  if (!auth.ok) return { error: auth.error };

  const parsed = parseTransaksi(formData);
  if (!parsed.ok) return { error: parsed.error };

  const supabase = await createClient();
  const { error } = await supabase.from("transaksi").insert(parsed.row);
  if (error) return { error: `Gagal menyimpan: ${error.message}` };

  revalidatePath("/", "layout");
  return { success: "Transaksi berhasil dicatat." };
}

export async function updateTransaksi(id: string, _prev: ActionState, formData: FormData): Promise<ActionState> {
  const auth = await requireBendahara();
  if (!auth.ok) return { error: auth.error };

  const parsed = parseTransaksi(formData);
  if (!parsed.ok) return { error: parsed.error };

  const supabase = await createClient();
  const { error } = await supabase.from("transaksi").update(parsed.row).eq("id", id);
  if (error) return { error: `Gagal memperbarui: ${error.message}` };

  revalidatePath("/", "layout");
  redirect("/transaksi");
}

export async function deleteTransaksi(id: string) {
  const auth = await requireBendahara();
  if (!auth.ok) throw new Error(auth.error);

  const supabase = await createClient();
  const { error } = await supabase.from("transaksi").delete().eq("id", id);
  if (error) throw new Error(`Gagal menghapus: ${error.message}`);

  revalidatePath("/", "layout");
}
