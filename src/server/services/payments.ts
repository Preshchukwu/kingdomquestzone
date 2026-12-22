import "server-only";

import { eq } from "drizzle-orm";

import { db } from "@/server/db";
import { orders } from "@/server/db/schema";
import { logger } from "@/server/logger";
import { verifyTransaction, type VerifiedTransaction } from "@/server/payments/flutterwave";
import { sendOrderConfirmation } from "./email";
import { grantEntitlementsForOrder } from "./entitlements";
import { markFailed, markNeedsReview, markPaid } from "./orders";

export type SettleResult =
  | { outcome: "paid"; orderId: string }
  | { outcome: "already_settled"; orderId: string; status: string }
  | { outcome: "failed"; orderId: string }
  | { outcome: "needs_review"; orderId: string; reason: string }
  | { outcome: "unknown_order" };

/** Pure comparison, unit-tested: does the verified transaction exactly match the order? */
export function checkTransactionMatches(
  tx: Pick<VerifiedTransaction, "tx_ref" | "amount" | "currency" | "status">,
  order: { txRef: string; totalMinor: number; currency: string },
): { ok: true } | { ok: false; reason: string } {
  if (tx.tx_ref !== order.txRef) return { ok: false, reason: `tx_ref mismatch (${tx.tx_ref})` };
  if (tx.currency !== order.currency) return { ok: false, reason: `currency mismatch (${tx.currency})` };
  // Flutterwave returns major units; compare in kobo to avoid float drift.
  if (Math.round(tx.amount * 100) !== order.totalMinor) {
    return { ok: false, reason: `amount mismatch (${tx.amount} vs ${order.totalMinor / 100})` };
  }
  return { ok: true };
}

/**
 * THE single settlement path, used by both the redirect callback and the webhook
 * (flutterwave-integration skill). Never trust the redirect or webhook body: always re-verify.
 */
export async function settleTransaction(transactionId: number): Promise<SettleResult> {
  const tx = await verifyTransaction(transactionId);

  const order = await db.query.orders.findFirst({ where: eq(orders.txRef, tx.tx_ref) });
  if (!order) {
    logger.warn({ event: "payment.unknown_order", txRef: tx.tx_ref, transactionId });
    return { outcome: "unknown_order" };
  }
  if (order.status !== "pending") {
    return { outcome: "already_settled", orderId: order.id, status: order.status };
  }

  if (tx.status !== "successful") {
    if (tx.status === "failed") {
      await markFailed(order.id, tx.id);
      return { outcome: "failed", orderId: order.id };
    }
    // "pending" etc.: leave the order alone; the webhook will come back.
    return { outcome: "already_settled", orderId: order.id, status: order.status };
  }

  const match = checkTransactionMatches(tx, order);
  if (!match.ok) {
    logger.error({ event: "payment.mismatch", orderId: order.id, reason: match.reason });
    await markNeedsReview(order.id, tx.id, match.reason);
    return { outcome: "needs_review", orderId: order.id, reason: match.reason };
  }

  const settled = await db.transaction(async (trx) => {
    const paid = await markPaid(trx, order.id, tx.id);
    if (!paid) return false; // a concurrent settle won the race
    await grantEntitlementsForOrder(trx, order.id);
    return true;
  });

  if (!settled) {
    const fresh = await db.query.orders.findFirst({ where: eq(orders.id, order.id), columns: { status: true } });
    return { outcome: "already_settled", orderId: order.id, status: fresh?.status ?? "unknown" };
  }

  logger.info({ event: "payment.settled", orderId: order.id, txRef: order.txRef });
  // Outside the transaction; failure must not undo the payment.
  await sendOrderConfirmation(order.id).catch((err: unknown) =>
    logger.error({ event: "email.order_confirmation.threw", orderId: order.id, err: String(err) }),
  );
  return { outcome: "paid", orderId: order.id };
}
