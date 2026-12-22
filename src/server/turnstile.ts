import "server-only";

import { z } from "zod";

import { env } from "@/env";
import { logger } from "@/server/logger";

const responseSchema = z.object({ success: z.boolean(), "error-codes": z.array(z.string()).optional() });

/** Verifies a Cloudflare Turnstile token server-side. */
export async function verifyTurnstile(token: string, ip?: string): Promise<boolean> {
  const form = new URLSearchParams({ secret: env.TURNSTILE_SECRET_KEY, response: token });
  if (ip) form.set("remoteip", ip);
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: form,
      cache: "no-store",
      signal: AbortSignal.timeout(8_000),
    });
    const parsed = responseSchema.safeParse(await res.json());
    return parsed.success && parsed.data.success;
  } catch (err) {
    logger.warn({ event: "turnstile.verify_failed", err: err instanceof Error ? err.message : String(err) });
    return false;
  }
}
