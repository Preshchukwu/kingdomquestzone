import { sql } from "drizzle-orm";
import { boolean, index, integer, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

import { profiles } from "./profiles";

export const GAME_KEYS = ["truth-or-dare", "kingdom-match"] as const;
export type GameKey = (typeof GAME_KEYS)[number];

export const CARD_KINDS = ["truth", "dare", "trivia", "grace", "judgement", "match"] as const;
export type CardKind = (typeof CARD_KINDS)[number];

export const PATTERNS = ["wave", "zigzag", "squares", "kente", "adire"] as const;

export const games = pgTable("games", {
  key: text({ enum: GAME_KEYS }).primaryKey(),
  name: text().notNull(),
  active: boolean().notNull().default(true),
});

export const gameCards = pgTable(
  "game_cards",
  {
    id: uuid().primaryKey().defaultRandom(),
    /** Stable natural key for idempotent seeding/imports, e.g. "tod-truth-001". */
    slug: text().notNull().unique(),
    gameKey: text({ enum: GAME_KEYS })
      .notNull()
      .references(() => games.key, { onDelete: "cascade" }),
    kind: text({ enum: CARD_KINDS }).notNull(),
    prompt: text().notNull(),
    answer: text(),
    /** e.g. "Jeremiah 29:11" */
    reference: text(),
    /** Public-domain translation only (KJV/WEB) unless licensed. */
    verseText: text(),
    pattern: text({ enum: PATTERNS }),
    palette: text(),
    isSample: boolean().notNull().default(false),
    active: boolean().notNull().default(false),
    approvedBy: text(),
    sort: integer().notNull().default(0),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    index("game_cards_game_active_idx").on(t.gameKey, t.active),
    index("game_cards_sample_idx")
      .on(t.gameKey)
      .where(sql`${t.isSample}`),
  ],
);

/** Phase 2: Kingdom Match best scores. */
export const matchScores = pgTable(
  "match_scores",
  {
    id: uuid().primaryKey().defaultRandom(),
    userId: uuid()
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    grid: text({ enum: ["3x4", "4x4", "4x6"] }).notNull(),
    moves: integer().notNull(),
    ms: integer().notNull(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("match_scores_user_idx").on(t.userId), index("match_scores_board_idx").on(t.grid, t.ms)],
);

export type GameCard = typeof gameCards.$inferSelect;
