import "server-only";

/**
 * Flutterwave webhook handler (v3 "verif-hash" webhooks).
 *
 * Copy to: src/app/api/webhooks/flutterwave/route.ts (the live copy already exists there)
 *
 * Flow:
 *   1. Authenticate: timing-safe compare of the `verif-hash` header with FLW_SECRET_HASH.
 *   2. Parse the body minimally (zod). Never trust its status/amount.
 *   3. Record the event in `payment_events` (idempotent on provider + provider_event_id).
 *      If it was already processed, return 200 immediately.
 *   4. Ignore event types we don't handle (still 200).
 *   5. Settle through `settleTransaction(data.id)`, which re-verifies with the Flutterwave API.
 *   6. Mark the event processed. Return 200.
 *   7. On unexpected errors, store the error and return 500 so Flutterwave retries.
 *      The retry is safe because settlement is idempotent.
 *
 * See: .agents/skills/flutterwave-integration/SKILL.md, .agents/rules/security.md §2
 */
import { timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";

import { env } from "@/env";
import { db } from "@/server/db";
import { paymentEvents } from "@/server/db/schema";
import { logger } from "@/server/logger";
import { settleTransaction } from "@/server/services/payments";

const PROVIDER = "flutterwave";
const HANDLED_EVENTS = new Set(["charge.completed"]);
const MAX_BODY_BYTES = 64 * 1024;

const webhookSchema = z.object({
  event: z.string().max(100),
  data: z.looseObject({
    id: z.union([z.number(), z.string().regex(/^\d+$/)]).transform(Number),
    tx_ref: z.string().max(100),
    status: z.string().max(40).optional(),
  }),
});

function isAuthentic(received: string | null): boolean {
  if (!received) return false;
  const a = Buffer.from(received, "utf8");
  const b = Buffer.from(env.FLW_SECRET_HASH, "utf8");
  if (a.length !== b.length) return false; // timingSafeEqual throws on length mismatch
  return timingSafeEqual(a, b);
}

const ok = (body: Record<string, unknown> = { received: true }) => NextResponse.json(body, { status: 200 });

export async function POST(req: NextRequest) {
  // 1. Authenticate before doing any work.
  if (!isAuthentic(req.headers.get("verif-hash"))) {
    logger.warn({ event: "webhook.flutterwave.unauthorized" });
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  // 2. Read and parse the body (bounded).
  const raw = await req.text();
  if (raw.length > MAX_BODY_BYTES) {
    return NextResponse.json({ error: "payload_too_large" }, { status: 413 });
  }

  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const parsed = webhookSchema.safeParse(json);
  if (!parsed.success) {
    logger.warn({ event: "webhook.flutterwave.invalid_payload" });
    return NextResponse.json({ error: "invalid_payload" }, { status: 400 });
  }

  const { event, data } = parsed.data;
  // One Flutterwave transaction can emit several notifications (e.g. pending → successful).
  // Keying on id + status makes each distinct state change its own event.
  const providerEventId = `${data.id}:${data.status ?? "unknown"}`;

  // 3. Record the event (idempotent).
  const [inserted] = await db
    .insert(paymentEvents)
    .values({
      provider: PROVIDER,
      providerEventId,
      eventType: event,
      txRef: data.tx_ref,
      payload: json as Record<string, unknown>, // stored for audit; access restricted, never logged
    })
    .onConflictDoNothing({ target: [paymentEvents.provider, paymentEvents.providerEventId] })
    .returning({ id: paymentEvents.id });

  let eventRowId = inserted?.id;
  if (!eventRowId) {
    const existing = await db.query.paymentEvents.findFirst({
      where: and(eq(paymentEvents.provider, PROVIDER), eq(paymentEvents.providerEventId, providerEventId)),
      columns: { id: true, processedAt: true },
    });
    if (existing?.processedAt) {
      return ok({ received: true, duplicate: true });
    }
    eventRowId = existing?.id; // previously failed attempt → reprocess
  }

  // 4. Ignore events we don't act on.
  if (!HANDLED_EVENTS.has(event)) {
    if (eventRowId) {
      await db.update(paymentEvents).set({ processedAt: new Date() }).where(eq(paymentEvents.id, eventRowId));
    }
    return ok({ received: true, ignored: event });
  }

  // 5. Settle. settleTransaction re-verifies with Flutterwave; the body is only a notification.
  try {
    const result = await settleTransaction(data.id);

    if (eventRowId) {
      await db
        .update(paymentEvents)
        .set({ processedAt: new Date(), error: null })
        .where(eq(paymentEvents.id, eventRowId));
    }

    logger.info({
      event: "webhook.flutterwave.settled",
      outcome: result.outcome,
      txRef: data.tx_ref,
    });
    // 6. Unknown orders / needs_review are still "handled" from Flutterwave's point of view.
    return ok({ received: true, outcome: result.outcome });
  } catch (err) {
    // 7. Unexpected failure: keep processed_at NULL so the retry reprocesses.
    const message = err instanceof Error ? err.message : "unknown_error";
    if (eventRowId) {
      await db
        .update(paymentEvents)
        .set({ error: message.slice(0, 500) })
        .where(eq(paymentEvents.id, eventRowId))
        .catch(() => undefined);
    }
    logger.error({ event: "webhook.flutterwave.failed", txRef: data.tx_ref, err: message });
    return NextResponse.json({ error: "processing_failed" }, { status: 500 });
  }
}

/** Only POST is accepted. */
export function GET() {
  return NextResponse.json({ error: "method_not_allowed" }, { status: 405, headers: { Allow: "POST" } });
}
