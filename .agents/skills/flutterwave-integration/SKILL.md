---
name: flutterwave-integration
description: Implement or change anything payment-related for Kingdom Quest Zone using Flutterwave v3 Standard (hosted checkout). Covers creating payment links, the redirect callback, server-side verification, the webhook, order settlement, entitlements, refunds and testing. Use for checkout, orders, webhooks, refunds. Never use Paystack or Stripe.
---

# Flutterwave integration

Read first: `.agents/rules/security.md` §2 and `.agents/rules/architecture.md` §4–§5.

## Mental model

```
createCheckout()  →  order (pending) + tx_ref  →  Flutterwave hosted page
                                                      │
          ┌───────────── redirect ────────────────────┤──────────── webhook ─────────────┐
          ▼                                                                              ▼
/checkout/callback?transaction_id=…                                   POST /api/webhooks/flutterwave
          │                                                                              │
          └──────────────►  settleTransaction(transactionId)  ◄──────────────────────────┘
                              1. GET /v3/transactions/:id/verify
                              2. load order by tx_ref
                              3. compare status, tx_ref, currency, amount
                              4. conditional UPDATE pending → paid | failed | needs_review
                              5. grant entitlements (digital) → fulfilled
                              6. after commit: send emails (idempotent)
```

Whichever entry point arrives first settles the order. The other becomes a no-op.

## Files you will touch

| File                                         | Role                                                          |
| -------------------------------------------- | ------------------------------------------------------------- |
| `src/server/payments/flutterwave.ts`         | Typed API client (below)                                      |
| `src/server/services/checkout.ts`            | `createCheckout()` builds the order and gets the hosted link  |
| `src/server/services/payments.ts`            | `settleTransaction()`, the single settlement path             |
| `src/server/services/orders.ts`              | State transitions (`markPaid`, `markFailed`, …)               |
| `src/server/services/entitlements.ts`        | `grantEntitlementsForOrder()`, `revokeEntitlementsForOrder()` |
| `src/app/api/checkout/route.ts`              | POST, created with the `api-route-scaffolder` skill           |
| `src/app/api/webhooks/flutterwave/route.ts`  | Copy from `resources/webhook-handler.ts`                      |
| `src/app/(store)/checkout/callback/page.tsx` | Server component that calls `settleTransaction`               |

## Environment

```
FLW_SECRET_KEY=FLWSECK_TEST-xxxxxxxx-X     # test key outside production
FLW_SECRET_HASH=<long random string>       # you choose it; paste the SAME value in Flutterwave Dashboard → Settings → Webhooks
NEXT_PUBLIC_SITE_URL=https://…             # used to build redirect_url
```

Generate the hash with `openssl rand -hex 32`. Set the webhook URL in the dashboard to `https://<domain>/api/webhooks/flutterwave`, and tick "charge.completed" events.

## 1. API client: `src/server/payments/flutterwave.ts`

```ts
import "server-only";
import { z } from "zod";
import { env } from "@/env";

const BASE_URL = "https://api.flutterwave.com/v3";

export class FlutterwaveError extends Error {
  constructor(
    message: string,
    readonly httpStatus: number,
    readonly body: unknown,
  ) {
    super(message);
    this.name = "FlutterwaveError";
  }
}

const envelope = z.object({ status: z.string(), message: z.string().optional(), data: z.unknown() });

async function flw<T>(path: string, schema: z.ZodType<T>, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${env.FLW_SECRET_KEY}`,
      "Content-Type": "application/json",
      ...init?.headers,
    },
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  const json: unknown = await res.json().catch(() => null);
  const parsed = envelope.safeParse(json);
  if (!res.ok || !parsed.success || parsed.data.status !== "success") {
    throw new FlutterwaveError(`Flutterwave ${path} failed`, res.status, json);
  }
  return schema.parse(parsed.data.data);
}

// ---- Create hosted payment link (Standard) ----
export type CreatePaymentInput = {
  txRef: string;
  amountMinor: number; // kobo
  currency: "NGN" | "USD";
  redirectUrl: string;
  customer: { email: string; name: string; phone?: string };
  orderId: string;
};

export async function createPaymentLink(input: CreatePaymentInput): Promise<string> {
  const data = await flw("/payments", z.object({ link: z.string().url() }), {
    method: "POST",
    body: JSON.stringify({
      tx_ref: input.txRef,
      amount: input.amountMinor / 100, // Flutterwave expects major units
      currency: input.currency,
      redirect_url: input.redirectUrl,
      customer: { email: input.customer.email, name: input.customer.name, phonenumber: input.customer.phone },
      customizations: {
        title: "Kingdom Quest Zone",
        description: "Truth or Dare: Spirit Quest & Kingdom Match",
        logo: `${env.NEXT_PUBLIC_SITE_URL}/brand/kqz-mark.png`,
      },
      meta: { order_id: input.orderId },
      payment_options: "card, banktransfer, ussd",
    }),
  });
  return data.link;
}

// ---- Verify a transaction (THE source of truth) ----
export const verifiedTransactionSchema = z.object({
  id: z.number(),
  tx_ref: z.string(),
  flw_ref: z.string().optional(),
  amount: z.number(),
  charged_amount: z.number().optional(),
  currency: z.string(),
  status: z.string(), // "successful" | "failed" | "pending" …
  customer: z.object({ email: z.string() }).partial().optional(),
});
export type VerifiedTransaction = z.infer<typeof verifiedTransactionSchema>;

export function verifyTransaction(transactionId: number | string): Promise<VerifiedTransaction> {
  return flw(`/transactions/${encodeURIComponent(String(transactionId))}/verify`, verifiedTransactionSchema);
}

export function verifyByReference(txRef: string): Promise<VerifiedTransaction> {
  return flw(`/transactions/verify_by_reference?tx_ref=${encodeURIComponent(txRef)}`, verifiedTransactionSchema);
}

// ---- Refund (admin only) ----
export function refundTransaction(transactionId: number, amountMinor?: number) {
  return flw(`/transactions/${transactionId}/refund`, z.unknown(), {
    method: "POST",
    body: JSON.stringify(amountMinor ? { amount: amountMinor / 100 } : {}),
  });
}
```

## 2. Creating a checkout: `services/checkout.ts`

Rules:

- The input is `{ items: { productId, quantity }[], shippingZoneCode?, customer, shippingAddress? }`. **It contains no prices.**
- Load the active products by ID. Reject unknown or inactive ones and quantity > 10. For physical items, check stock.
- If any item is digital, require a signed-in user and use `session.user.email` as the customer email.
- Physical items require `shippingZoneCode` + address. Digital-only orders have no shipping.
- `txRef = "KQZ-" + base32(randomBytes(10))`.
- Insert the order + items (snapshots) in **one transaction**. Then call `createPaymentLink` **outside** the transaction.
- If the link call fails, mark the order `cancelled` and throw `ApiError("PAYMENT_PROVIDER_UNAVAILABLE", 502)`.
- `redirectUrl = ${NEXT_PUBLIC_SITE_URL}/checkout/callback`.
- Return `{ checkoutUrl, txRef }`. The client does `window.location.assign(checkoutUrl)`.

## 3. Settlement: `services/payments.ts`

```ts
import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/server/db";
import { orders } from "@/server/db/schema";
import { verifyTransaction } from "@/server/payments/flutterwave";
import { markPaid, markFailed, markNeedsReview } from "@/server/services/orders";
import { grantEntitlementsForOrder } from "@/server/services/entitlements";
import { sendOrderConfirmation } from "@/server/services/email";
import { logger } from "@/server/logger";

export type SettleResult =
  | { outcome: "paid"; orderId: string; txRef: string }
  | { outcome: "already_settled"; orderId: string; txRef: string; status: string }
  | { outcome: "failed"; orderId: string; txRef: string }
  | { outcome: "pending"; orderId: string; txRef: string }
  | { outcome: "needs_review"; orderId: string; txRef: string; reason: string }
  | { outcome: "unknown_order"; txRef: string };

/** Verifies with Flutterwave and settles the matching order. Idempotent. May send email. */
export async function settleTransaction(transactionId: number | string): Promise<SettleResult> {
  const tx = await verifyTransaction(transactionId);

  const order = await db.query.orders.findFirst({ where: eq(orders.txRef, tx.tx_ref) });
  if (!order) {
    logger.warn({ event: "payment.unknown_order", txRef: tx.tx_ref });
    return { outcome: "unknown_order", txRef: tx.tx_ref };
  }
  const base = { orderId: order.id, txRef: order.txRef };

  if (order.status !== "pending") {
    return { outcome: "already_settled", ...base, status: order.status };
  }
  if (tx.status === "pending") return { outcome: "pending", ...base };
  if (tx.status !== "successful") {
    await markFailed(order.id, tx.id);
    return { outcome: "failed", ...base };
  }

  const paidMinor = Math.round(tx.amount * 100);
  if (tx.currency !== order.currency || paidMinor !== order.totalMinor) {
    const reason = `expected ${order.totalMinor} ${order.currency}, got ${paidMinor} ${tx.currency}`;
    await markNeedsReview(order.id, tx.id, reason);
    logger.error({ event: "order.needs_review", orderId: order.id, txRef: order.txRef, reason });
    return { outcome: "needs_review", ...base, reason };
  }

  const transitioned = await db.transaction(async (trx) => {
    const updated = await markPaid(trx, order.id, tx.id); // UPDATE … WHERE status='pending' RETURNING
    if (!updated) return false; // someone else won the race
    await grantEntitlementsForOrder(trx, order.id); // ON CONFLICT DO NOTHING; sets fulfilled if all digital
    return true;
  });

  if (!transitioned) {
    return { outcome: "already_settled", ...base, status: "paid" };
  }
  logger.info({ event: "order.paid", orderId: order.id, txRef: order.txRef });
  await sendOrderConfirmation(order.id).catch((err) =>
    logger.error({ event: "email.order_confirmation_failed", orderId: order.id, err: String(err) }),
  );
  return { outcome: "paid", ...base };
}
```

`sendOrderConfirmation` must itself be idempotent. Store `confirmation_sent_at` on the order and skip the send if it is already set.

## 4. Callback page: `(store)/checkout/callback/page.tsx`

- Read `searchParams.transaction_id`. If it is missing or `status=cancelled`, look up the order by `tx_ref` and show the "Payment cancelled, try again" state. **Never mark anything from params.**
- Otherwise call `settleTransaction(transaction_id)` inside a try/catch and render one of the states:
  - `paid` / `already_settled` → celebration (confetti, knight cheers, "Play now" for digital, "We'll ship it" for physical).
  - `pending` → "Confirming your payment…". A client island polls `GET /api/orders/[txRef]` every 3s for up to 60s.
  - `failed` → a friendly retry button that starts a new checkout from the same cart.
  - `needs_review` → "We received your payment and are confirming it. We'll email you." Notify the admin.
- Wrap the request-time part (reading `searchParams`, settling) in `<Suspense>` so the page shell stays static; `robots: noindex`. Do not add `dynamic`/`runtime` exports (not allowed under Cache Components).

## 5. Webhook

Copy `resources/webhook-handler.ts` to `src/app/api/webhooks/flutterwave/route.ts`. Key points:

- Authenticate `verif-hash` with a timing-safe compare **before** parsing anything.
- Record the event in `payment_events` (dedupe on `(provider, provider_event_id)`). Skip it only if it was already **processed**.
- Re-verify through `settleTransaction(data.id)`. Never trust the body's `status`/`amount`.
- Return `200` for handled, duplicate and ignored events. Return `500` only for unexpected failures, so Flutterwave retries.
- Route handlers run on Node by default, so `node:crypto` works. Do not add a `runtime` export (Cache Components rejects it).

> If the Flutterwave dashboard for this account shows **v4 webhooks** (a `flutterwave-signature` HMAC header instead of `verif-hash`), switch the auth step to an HMAC-SHA256 of the raw body with the secret hash, compared timing-safely. Everything after authentication stays the same. Check the current docs before changing this.

## 6. Refunds (admin)

`PATCH /api/admin/orders/[id]` with `{ action: "refund" }`:

1. `requireAdmin()`.
2. The order must be `paid` or `fulfilled`.
3. Call `refundTransaction(order.flwTransactionId)`.
4. In one DB transaction: set status `refunded` and revoke entitlements (`revoked_at = now()`).
5. Log and email the customer.

## 7. Testing checklist

- [ ] **Unit:** `settleTransaction` for each branch: paid, already settled, failed, pending, amount mismatch, currency mismatch, unknown tx_ref, concurrent double call (the second returns `already_settled`). Mock `verifyTransaction` and use a test DB or transaction rollback.
- [ ] **Unit:** checkout totals ignore any client-sent price fields. Digital items without a session are rejected (401). Inactive products are rejected.
- [ ] **Webhook:** missing hash → 401; wrong hash → 401; valid duplicate → 200 with no second email; non-`charge.completed` event → 200 ignored.
- [ ] **E2E** (Flutterwave test mode): pay with a Flutterwave test card from the current docs (https://developer.flutterwave.com/docs/test-cards). Land on the callback, then confirm the order is `paid`, the entitlement exists, and `/play/truth-or-dare` loads the full deck.
- [ ] **Local webhook testing:** expose the dev server (`ngrok http 3000` or `cloudflared tunnel`), set the dashboard webhook URL to the tunnel, then pay with a test card.
- [ ] Before go-live: swap to live keys in Vercel Production only, set the live webhook URL and secret hash, and do a real ₦100 purchase with a refund.

## Never

- Never mark an order paid from the redirect params or the raw webhook body.
- Never trust an amount the client sends.
- Never log the full webhook payload or customer details at info level.
- Never create the payment link inside the DB transaction. Network calls inside transactions hold locks.
- Never use Paystack or Stripe SDKs. Do not add Flutterwave's inline JS unless the owner asks for it. If they do, update the CSP in `security.md`.
