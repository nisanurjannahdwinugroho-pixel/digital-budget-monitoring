import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { supabaseConfig } from "./config";

/** Supabase client untuk Server Components, Server Actions, dan Route Handlers. */
export async function createClient() {
  // Data keuangan selalu per-request (bergantung pada sesi), jadi jangan di-prerender.
  await connection();
  const cookieStore = await cookies();
  const { url, key } = supabaseConfig();

  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Dipanggil dari Server Component (tidak bisa set cookie).
          // Proxy (proxy.ts) akan menyegarkan sesi, jadi aman diabaikan.
        }
      },
    },
  });
}
