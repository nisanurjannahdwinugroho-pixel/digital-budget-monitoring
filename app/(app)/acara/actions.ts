"use server";

import { revalidatePath } from "next/cache";
import { requireBendahara } from "@/lib/auth";
import { getText, parseDate } from "@/lib/form";
import { createClient } from "@/lib/supabase/server";
import type { ActionState } from "@/lib/types";

export async function createAcara(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const auth = await requireBendahara();
  if (!auth.ok) return { error: auth.error };

  const nama = getText(formData, "nama");
  const deskripsi = getText(formData, "deskripsi");
  const tanggalRaw = getText(formData, "tanggal");
  const tanggal = tanggalRaw === "" ? null : parseDate(tanggalRaw);

  if (!nama) return { error: "Nama acara wajib diisi." };
  if (tanggalRaw !== "" && tanggal === null) return { error: "Tanggal tidak valid." };

  const supabase = await createClient();
  const { error } = await supabase.from("events").insert({
    nama,
    deskripsi: deskripsi || null,
    tanggal,
  });
  if (error) return { error: `Gagal menyimpan: ${error.message}` };

  revalidatePath("/", "layout");
  return { success: `Acara "${nama}" berhasil dibuat.` };
}

export async function deleteAcara(id: string): Promise<ActionState> {
  const auth = await requireBendahara();
  if (!auth.ok) return { error: auth.error };

  const supabase = await createClient();
  const { error } = await supabase.from("events").delete().eq("id", id);
  if (error) {
    // Foreign key (on delete restrict): acara yang sudah punya anggaran/transaksi tidak bisa dihapus.
    if (error.code === "23503") {
      return { error: "Acara ini sudah memiliki anggaran atau transaksi, sehingga tidak bisa dihapus." };
    }
    return { error: `Gagal menghapus: ${error.message}` };
  }

  revalidatePath("/", "layout");
  return { success: "Acara dihapus." };
}
