import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/** Callback OAuth: menukar `code` dari Google menjadi sesi Supabase. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = url.searchParams.get("next") ?? "/";
  // Hanya izinkan path relatif internal untuk mencegah open redirect.
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(new URL(safeNext, url.origin));
    }
  }

  return NextResponse.redirect(
    new URL(`/login?error=${encodeURIComponent("Login gagal. Silakan coba lagi.")}`, url.origin),
  );
}
