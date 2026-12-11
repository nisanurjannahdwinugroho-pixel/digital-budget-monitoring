import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

export type Role = "bendahara" | "anggota";
export type Status = "menunggu" | "aktif";

export type Viewer = {
  id: string;
  email: string;
  nama: string;
  role: Role;
  status: Status;
};

/**
 * Mengembalikan pengguna yang sedang login beserta profilnya, atau null.
 * Di-cache per request agar layout dan halaman tidak query dua kali.
 */
export const getViewer = cache(async (): Promise<Viewer | null> => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("email, nama, role, status")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile) return null;

  return {
    id: user.id,
    email: profile.email ?? user.email ?? "",
    nama: profile.nama ?? profile.email ?? "",
    role: profile.role as Role,
    status: profile.status as Status,
  };
});

/** Hanya bendahara aktif yang boleh menulis data. Dipakai di setiap Server Action. */
export async function requireBendahara(): Promise<{ ok: true } | { ok: false; error: string }> {
  const viewer = await getViewer();
  if (!viewer || viewer.status !== "aktif") {
    return { ok: false, error: "Sesi tidak valid. Silakan login ulang." };
  }
  if (viewer.role !== "bendahara") {
    return { ok: false, error: "Hanya bendahara yang bisa mengubah data." };
  }
  return { ok: true };
}
