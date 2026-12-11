"use server";

import { revalidatePath } from "next/cache";
import { requireBendahara } from "@/lib/auth";
import { getText, parseDate, parseNominal, parseOptionalUuid } from "@/lib/form";
import { createClient } from "@/lib/supabase/server";
import type { ActionState } from "@/lib/types";

export async function createAnggaran(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const auth = await requireBendahara();
  if (!auth.ok) return { error: auth.error };

  const tanggal = parseDate(getText(formData, "tanggal"));
  const keterangan = getText(formData, "keterangan");
  const jumlah = parseNominal(getText(formData, "jumlah"));
  const eventId = parseOptionalUuid(getText(formData, "event_id"));

  if (!tanggal) return { error: "Tanggal tidak valid." };
  if (!keterangan) return { error: "Keterangan wajib diisi." };
  if (jumlah === null) return { error: "Jumlah harus bilangan bulat lebih dari 0." };
  if (eventId === undefined) return { error: "Acara tidak valid." };

  const supabase = await createClient();
  const { error } = await supabase.from("anggaran").insert({
    tanggal,
    keterangan,
    jumlah,
    event_id: eventId,
  });
  if (error) return { error: `Gagal menyimpan: ${error.message}` };

  revalidatePath("/", "layout");
  return { success: "Dana berhasil ditambahkan ke kas." };
}

export async function deleteAnggaran(id: string) {
  const auth = await requireBendahara();
  if (!auth.ok) throw new Error(auth.error);

  const supabase = await createClient();
  const { error } = await supabase.from("anggaran").delete().eq("id", id);
  if (error) throw new Error(`Gagal menghapus: ${error.message}`);

  revalidatePath("/", "layout");
}
