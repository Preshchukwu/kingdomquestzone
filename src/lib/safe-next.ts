/** A same-site path to return to after sign-in (blocks //evil.com and absolute URLs). */
export function safeNext(raw: string | null | undefined, fallback = "/account"): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/\\")) return fallback;
  if (raw.startsWith("/sign-in")) return fallback;
  return raw;
}
