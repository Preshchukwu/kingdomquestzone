import { sql } from "drizzle-orm";
import {
  bigint,
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

import { GAME_KEYS } from "./games";
import { profiles } from "./profiles";

export const PRODUCT_KINDS = ["physical", "digital", "bundle"] as const;
export const ORDER_STATUSES = [
  "pending",
  "paid",
  "fulfilled",
  "failed",
  "cancelled",
  "refunded",
  "needs_review",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const products = pgTable(
  "products",
  {
    id: uuid().primaryKey().defaultRandom(),
    slug: text().notNull().unique(),
    name: text().notNull(),
    description: text(),
    kind: text({ enum: PRODUCT_KINDS }).notNull(),
    /** Games this product unlocks (digital/bundle). */
    gameKeys: text({ enum: GAME_KEYS })
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    priceMinor: integer().notNull(),
    currency: text().notNull().default("NGN"),
    /** Physical only; null = not tracked. */
    stock: integer(),
    active: boolean().notNull().default(false),
    sort: integer().notNull().default(0),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [check("products_price_nonneg", sql`${t.priceMinor} >= 0`)],
);

export const shippingZones = pgTable("shipping_zones", {
  id: uuid().primaryKey().defaultRandom(),
  code: text().notNull().unique(),
  name: text().notNull(),
  feeMinor: integer().notNull(),
  currency: text().notNull().default("NGN"),
  active: boolean().notNull().default(true),
});

export const orders = pgTable(
  "orders",
  {
    id: uuid().primaryKey().defaultRandom(),
    txRef: text().notNull().unique(),
    userId: uuid().references(() => profiles.id, { onDelete: "set null" }),
    email: text().notNull(),
    fullName: text().notNull(),
    phone: text(),
    status: text({ enum: ORDER_STATUSES }).notNull().default("pending"),
    subtotalMinor: integer().notNull(),
    shippingMinor: integer().notNull().default(0),
    totalMinor: integer().notNull(),
    currency: text().notNull().default("NGN"),
    shippingZoneId: uuid().references(() => shippingZones.id, { onDelete: "set null" }),
    shippingAddress: jsonb(),
    flwTransactionId: bigint({ mode: "number" }).unique(),
    reviewReason: text(),
    paidAt: timestamp({ withTimezone: true }),
    fulfilledAt: timestamp({ withTimezone: true }),
    confirmationSentAt: timestamp({ withTimezone: true }),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    index("orders_user_idx").on(t.userId),
    index("orders_status_idx").on(t.status),
    check("orders_total_nonneg", sql`${t.totalMinor} >= 0`),
  ],
);

export const orderItems = pgTable(
  "order_items",
  {
    id: uuid().primaryKey().defaultRandom(),
    orderId: uuid()
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    productId: uuid()
      .notNull()
      .references(() => products.id, { onDelete: "restrict" }),
    productName: text().notNull(),
    productKind: text({ enum: PRODUCT_KINDS }).notNull(),
    gameKeys: text({ enum: GAME_KEYS })
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    unitPriceMinor: integer().notNull(),
    quantity: integer().notNull(),
  },
  (t) => [
    index("order_items_order_idx").on(t.orderId),
    check("order_items_qty_range", sql`${t.quantity} between 1 and 10`),
  ],
);

export const entitlements = pgTable(
  "entitlements",
  {
    id: uuid().primaryKey().defaultRandom(),
    userId: uuid()
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    gameKey: text({ enum: GAME_KEYS }).notNull(),
    orderId: uuid().references(() => orders.id, { onDelete: "set null" }),
    grantedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    revokedAt: timestamp({ withTimezone: true }),
  },
  (t) => [unique("entitlements_user_game_uq").on(t.userId, t.gameKey)],
);

export const paymentEvents = pgTable(
  "payment_events",
  {
    id: uuid().primaryKey().defaultRandom(),
    provider: text().notNull(),
    providerEventId: text().notNull(),
    eventType: text().notNull(),
    txRef: text(),
    payload: jsonb().notNull(),
    receivedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    processedAt: timestamp({ withTimezone: true }),
    error: text(),
  },
  (t) => [
    unique("payment_events_provider_event_uq").on(t.provider, t.providerEventId),
    index("payment_events_tx_ref_idx").on(t.txRef),
  ],
);

export type Product = typeof products.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type OrderItem = typeof orderItems.$inferSelect;
