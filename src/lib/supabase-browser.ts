"use client";

import { createBrowserClient } from "@supabase/ssr";

let client: ReturnType<typeof createBrowserClient> | undefined;

/**
 * Supabase client for the browser, used for AUTH only (sign in / out). It stores the session in cookies,
 * which the server reads (server/auth/session.ts). NEXT_PUBLIC_* are written out literally so Next inlines them.
 */
export function supabaseBrowser() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error("Sign-in is not set up yet (Supabase keys missing).");
  client ??= createBrowserClient(url, key);
  return client;
}
