import "server-only";

import { and, desc, eq, isNull } from "drizzle-orm";

import { db } from "@/server/db";
import { entitlements, orders, type GameKey, type OrderStatus } from "@/server/db/schema";

/** Games this user owns (not refunded). */
export async function ownedGames(userId: string): Promise<GameKey[]> {
  const rows = await db.query.entitlements.findMany({
    where: and(eq(entitlements.userId, userId), isNull(entitlements.revokedAt)),
    columns: { gameKey: true },
  });
  return rows.map((r) => r.gameKey);
}

export type OrderSummary = {
  txRef: string;
  status: OrderStatus;
  totalMinor: number;
  createdAt: Date;
};

/** The user's most recent orders, newest first. */
export async function recentOrders(userId: string, limit = 20): Promise<OrderSummary[]> {
  return db.query.orders.findMany({
    where: eq(orders.userId, userId),
    columns: { txRef: true, status: true, totalMinor: true, createdAt: true },
    orderBy: desc(orders.createdAt),
    limit,
  });
}
