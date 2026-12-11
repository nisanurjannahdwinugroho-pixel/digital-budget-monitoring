import { Suspense } from "react";
import Image from "next/image";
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
    <div className="min-h-screen bg-slate-50 md:flex" aria-busy="true">
      <aside className="border-b border-slate-200/80 bg-white md:fixed md:inset-y-0 md:w-64 md:border-b-0 md:border-r" />
      <div className="flex-1 md:ml-64">
        <main className="mx-auto max-w-6xl px-4 py-8 md:px-10 md:py-10">
          <div className="h-8 w-56 animate-pulse rounded-lg bg-slate-200" />
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <div className="h-28 animate-pulse rounded-2xl bg-slate-200/70" />
            <div className="h-28 animate-pulse rounded-2xl bg-slate-200/70" />
            <div className="h-28 animate-pulse rounded-2xl bg-slate-200/70" />
          </div>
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
      <main className="flex min-h-screen items-center justify-center bg-gradient-to-b from-brand-50 to-slate-50 px-4">
        <div className="w-full max-w-md rounded-2xl border border-slate-200/80 bg-white p-8 text-center shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600">
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" />
            </svg>
          </span>
          <h1 className="text-lg font-semibold tracking-tight text-slate-900">Menunggu persetujuan</h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-500">
            Akun <span className="font-medium text-slate-700">{viewer.email}</span> sudah terdaftar, tetapi belum
            disetujui oleh bendahara. Hubungi bendahara BEM untuk mendapatkan akses.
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

  const initials = viewer.nama
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  return (
    <div className="min-h-screen bg-slate-50 md:flex">
      <aside className="border-b border-slate-200/80 bg-white md:fixed md:inset-y-0 md:flex md:w-64 md:flex-col md:border-b-0 md:border-r">
        <Link href="/" className="flex items-center gap-3 px-5 pb-4 pt-5 md:pb-5 md:pt-6">
          <Image
            src="/logo-bem.png"
            alt="Logo BEM Politeknik Astra"
            width={589}
            height={384}
            className="h-11 w-auto"
            priority
          />
          <div className="min-w-0">
            <p className="text-sm font-semibold leading-tight text-slate-900">Keuangan BEM</p>
            <p className="text-xs leading-tight text-slate-500">Politeknik Astra</p>
          </div>
        </Link>

        <div className="md:flex-1 md:pt-2">
          <NavLinks />
        </div>

        <div className="hidden border-t border-slate-100 p-4 md:block">
          <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-800">
              {initials || "?"}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-900">{viewer.nama}</p>
              <p className="truncate text-xs text-slate-500">
                {viewer.role === "bendahara" ? "Bendahara" : "Anggota"}
              </p>
            </div>
          </div>
          <form action={signOut} className="mt-2">
            <button
              type="submit"
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M15 4h4a1 1 0 011 1v14a1 1 0 01-1 1h-4M10 16l-4-4 4-4M6 12h11" />
              </svg>
              Keluar
            </button>
          </form>
        </div>
      </aside>

      <div className="flex-1 md:ml-64">
        <main className="mx-auto max-w-6xl px-4 py-8 md:px-10 md:py-10">
          {viewer.role !== "bendahara" && (
            <div className="mb-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              <svg viewBox="0 0 24 24" className="mt-0.5 h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 8v4M12 16h.01" />
              </svg>
              <p>Mode lihat saja. Hanya bendahara yang dapat menambah atau mengubah data.</p>
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
