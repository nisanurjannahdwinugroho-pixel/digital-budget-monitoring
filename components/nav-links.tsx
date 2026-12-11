"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

const ICON = {
  dashboard: (
    <>
      <rect x="3" y="3" width="7" height="9" rx="1.5" />
      <rect x="14" y="3" width="7" height="5" rx="1.5" />
      <rect x="14" y="12" width="7" height="9" rx="1.5" />
      <rect x="3" y="16" width="7" height="5" rx="1.5" />
    </>
  ),
  anggaran: (
    <>
      <path d="M3 17l6-6 4 4 8-8" />
      <path d="M14 7h7v7" />
    </>
  ),
  transaksi: (
    <>
      <path d="M7 20V4m0 0L4 7m3-3l3 3" />
      <path d="M17 4v16m0 0l3-3m-3 3l-3-3" />
    </>
  ),
  acara: (
    <>
      <rect x="3" y="4" width="18" height="17" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </>
  ),
};

const LINKS: { href: string; label: string; icon: keyof typeof ICON }[] = [
  { href: "/", label: "Dashboard", icon: "dashboard" },
  { href: "/anggaran", label: "Anggaran", icon: "anggaran" },
  { href: "/transaksi", label: "Transaksi", icon: "transaksi" },
  { href: "/acara", label: "Acara", icon: "acara" },
];

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] shrink-0" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

export function NavLinks() {
  const pathname = usePathname();

  return (
    <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:overflow-visible md:px-3 md:pb-0">
      {LINKS.map((link) => {
        const active = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={`group relative flex items-center gap-3 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-medium transition ${
              active
                ? "bg-brand-50 text-brand-800"
                : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            {active && (
              <span className="absolute inset-y-2 left-0 hidden w-1 rounded-r-full bg-brand-600 md:block" aria-hidden="true" />
            )}
            <span className={active ? "text-brand-600" : "text-slate-400 group-hover:text-slate-600"}>
              <Icon>{ICON[link.icon]}</Icon>
            </span>
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
