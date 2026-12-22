import "server-only";

import { and, eq, isNull } from "drizzle-orm";

import type { Tx } from "@/server/db";
import { entitlements, orderItems, orders, type GameKey } from "@/server/db/schema";
import { logger } from "@/server/logger";
import { markFulfilled } from "./orders";

/**
 * Grants game access for every digital/bundle item in a PAID order, inside the settlement transaction.
 * If the order has no physical items it is moved to `fulfilled`. Idempotent (ON CONFLICT DO NOTHING).
 */
export async function grantEntitlementsForOrder(trx: Tx, orderId: string): Promise<void> {
  const order = await trx.query.orders.findFirst({ where: eq(orders.id, orderId) });
  if (!order) throw new Error(`grantEntitlementsForOrder: order ${orderId} not found`);

  const items = await trx.query.orderItems.findMany({ where: eq(orderItems.orderId, orderId) });
  const gameKeys = new Set<GameKey>(items.flatMap((i) => i.gameKeys));
  const hasPhysical = items.some((i) => i.productKind === "physical" || i.productKind === "bundle");

  if (gameKeys.size > 0) {
    if (!order.userId) {
      // Checkout requires sign-in for digital items, so this should never happen.
      logger.error({ event: "entitlements.missing_user", orderId });
      throw new Error(`Order ${orderId} has digital items but no user`);
    }
    await trx
      .insert(entitlements)
      .values([...gameKeys].map((gameKey) => ({ userId: order.userId!, gameKey, orderId })))
      .onConflictDoNothing({ target: [entitlements.userId, entitlements.gameKey] });
  }

  if (!hasPhysical) await markFulfilled(trx, orderId);
}

/** Revokes entitlements granted by an order (refunds). */
export async function revokeEntitlementsForOrder(trx: Tx, orderId: string): Promise<void> {
  await trx
    .update(entitlements)
    .set({ revokedAt: new Date() })
    .where(and(eq(entitlements.orderId, orderId), isNull(entitlements.revokedAt)));
}

export async function hasEntitlement(trx: Pick<Tx, "query">, userId: string, gameKey: GameKey) {
  const row = await trx.query.entitlements.findFirst({
    where: and(eq(entitlements.userId, userId), eq(entitlements.gameKey, gameKey), isNull(entitlements.revokedAt)),
    columns: { id: true },
  });
  return Boolean(row);
}
