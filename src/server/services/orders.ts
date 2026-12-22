import "server-only";

import { and, eq } from "drizzle-orm";

import { db, type Tx } from "@/server/db";
import { orders } from "@/server/db/schema";
import { logger } from "@/server/logger";

/**
 * Order state transitions (architecture.md §4). Every transition is a conditional UPDATE on the
 * expected current status, so repeating one is a no-op. Returns the updated row or null.
 */

export async function markPaid(trx: Tx, orderId: string, flwTransactionId: number) {
  const [row] = await trx
    .update(orders)
    .set({ status: "paid", flwTransactionId, paidAt: new Date() })
    .where(and(eq(orders.id, orderId), eq(orders.status, "pending")))
    .returning();
  return row ?? null;
}

export async function markFulfilled(trx: Tx, orderId: string) {
  const [row] = await trx
    .update(orders)
    .set({ status: "fulfilled", fulfilledAt: new Date() })
    .where(and(eq(orders.id, orderId), eq(orders.status, "paid")))
    .returning();
  return row ?? null;
}

export async function markFailed(orderId: string, flwTransactionId: number) {
  const [row] = await db
    .update(orders)
    .set({ status: "failed", flwTransactionId })
    .where(and(eq(orders.id, orderId), eq(orders.status, "pending")))
    .returning();
  if (row) logger.info({ event: "order.failed", orderId, txRef: row.txRef });
  return row ?? null;
}

export async function markNeedsReview(orderId: string, flwTransactionId: number, reason: string) {
  const [row] = await db
    .update(orders)
    .set({ status: "needs_review", flwTransactionId, reviewReason: reason.slice(0, 500) })
    .where(and(eq(orders.id, orderId), eq(orders.status, "pending")))
    .returning();
  return row ?? null;
}

export async function markCancelled(orderId: string) {
  const [row] = await db
    .update(orders)
    .set({ status: "cancelled" })
    .where(and(eq(orders.id, orderId), eq(orders.status, "pending")))
    .returning();
  return row ?? null;
}
