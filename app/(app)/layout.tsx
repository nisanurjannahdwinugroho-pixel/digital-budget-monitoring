import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getViewer } from "@/lib/auth";
import { signOut } from "@/app/auth/actions";
import { secondaryButtonClass } from "@/components/ui";
import { NavLinks } from "@/components/nav-links";

// Layout dibungkus Suspense agar pembacaan sesi (cookies) tidak memblokir render awal.
// Kerangka kosong tampil dulu, lalu sidebar dan konten diisi setelah profil dimuat.
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<AppSkeleton />}>
      <AppFrame>{children}</AppFrame>
    </Suspense>
  );
}

function AppSkeleton() {
  return (
    <div className="min-h-screen md:flex" aria-busy="true">
      <aside className="border-b border-slate-200 bg-white md:fixed md:inset-y-0 md:w-60 md:border-b-0 md:border-r" />
      <div className="flex-1 md:ml-60">
        <main className="mx-auto max-w-6xl px-4 py-6 md:px-8 md:py-8">
          <div className="h-7 w-48 animate-pulse rounded bg-slate-200" />
        </main>
      </div>
    </div>
  );
}

async function AppFrame({ children }: { children: React.ReactNode }) {
  const viewer = await getViewer();
  if (!viewer) redirect("/login");

  if (viewer.status !== "aktif") {
    return (
      <main className="flex min-h-screen items-center justify-center px-4">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <h1 className="text-lg font-semibold text-slate-900">Menunggu persetujuan</h1>
          <p className="mt-2 text-sm text-slate-500">
            Akun <span className="font-medium text-slate-700">{viewer.email}</span> sudah terdaftar,
            tetapi belum disetujui oleh bendahara. Hubungi bendahara BEM untuk mendapatkan akses.
          </p>
          <form action={signOut} className="mt-6">
            <button type="submit" className={secondaryButtonClass}>
              Keluar
            </button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen md:flex">
      <aside className="border-b border-slate-200 bg-white md:fixed md:inset-y-0 md:w-60 md:border-b-0 md:border-r">
        <div className="flex items-center justify-between px-5 py-4 md:block md:py-6">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-xs font-bold text-white">
              BEM
            </span>
            <span className="font-semibold text-slate-900">Keuangan BEM</span>
          </Link>
        </div>

        <NavLinks />

        <div className="hidden border-t border-slate-200 px-5 py-4 md:block md:absolute md:inset-x-0 md:bottom-0">
          <p className="truncate text-sm font-medium text-slate-800">{viewer.nama}</p>
          <p className="truncate text-xs text-slate-500">
            {viewer.role === "bendahara" ? "Bendahara" : "Anggota"} · {viewer.email}
          </p>
          <form action={signOut} className="mt-3">
            <button type="submit" className="text-sm font-medium text-indigo-600 hover:text-indigo-500">
              Keluar
            </button>
          </form>
        </div>
      </aside>

      <div className="flex-1 md:ml-60">
        <main className="mx-auto max-w-6xl px-4 py-6 md:px-8 md:py-8">
          {viewer.role !== "bendahara" && (
            <p className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
              Mode lihat saja. Hanya bendahara yang dapat menambah atau mengubah data.
            </p>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
