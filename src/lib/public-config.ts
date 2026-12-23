/**
 * Optional public settings read directly so pages still render before the keys exist (UI phase).
 * Code that *needs* a key should use `env` from "@/env", which validates it.
 * NEXT_PUBLIC_* must be referenced literally so Next.js inlines them.
 */
export const TURNSTILE_SITE_KEY: string | undefined = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || undefined;
