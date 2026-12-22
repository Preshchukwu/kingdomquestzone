import "dotenv/config";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import * as schema from "../src/server/db/schema";

/**
 * Idempotent dev seed (db-migration-runner skill). Upserts on natural keys.
 * Card text = the real samples from docs/brand/ only; the full decks are TODO(owner).
 * Prices are placeholders (inactive products) until the owner confirms them.
 */
async function main() {
  if (process.env.NODE_ENV === "production" || process.env.VERCEL_ENV === "production") {
    throw new Error("Refusing to seed production.");
  }
  const url = process.env.DATABASE_URL_DIRECT;
  if (!url) throw new Error("DATABASE_URL_DIRECT is not set");
  const client = postgres(url, { max: 1 });
  const db = drizzle(client, { schema, casing: "snake_case" });

  try {
    await db
      .insert(schema.games)
      .values([
        { key: "truth-or-dare", name: "Truth or Dare: Spirit Quest" },
        { key: "kingdom-match", name: "Kingdom Match" },
      ])
      .onConflictDoUpdate({ target: schema.games.key, set: { name: sql`excluded.name` } });

    // TODO(owner): final prices. Placeholder kobo values; products stay inactive until confirmed.
    await db
      .insert(schema.products)
      .values([
        {
          slug: "spirit-quest-deck",
          name: "Truth or Dare: Spirit Quest (physical deck)",
          kind: "physical",
          priceMinor: 0,
          stock: 0,
          sort: 1,
        },
        {
          slug: "spirit-quest-digital",
          name: "Truth or Dare: Spirit Quest (e-version)",
          kind: "digital",
          gameKeys: ["truth-or-dare"],
          priceMinor: 0,
          sort: 2,
        },
        {
          slug: "kingdom-match-digital",
          name: "Kingdom Match (e-version)",
          kind: "digital",
          gameKeys: ["kingdom-match"],
          priceMinor: 0,
          sort: 3,
        },
      ])
      .onConflictDoUpdate({
        target: schema.products.slug,
        set: { name: sql`excluded.name`, sort: sql`excluded.sort` },
      });

    // TODO(owner): real zones and fees.
    await db
      .insert(schema.shippingZones)
      .values([
        { code: "lagos", name: "Lagos", feeMinor: 0, active: false },
        { code: "ng-other", name: "Rest of Nigeria", feeMinor: 0, active: false },
      ])
      .onConflictDoNothing({ target: schema.shippingZones.code });

    const T = "truth-or-dare" as const;
    const M = "kingdom-match" as const;
    const cards: (typeof schema.gameCards.$inferInsert)[] = [
      {
        slug: "tod-truth-001",
        gameKey: T,
        kind: "truth",
        prompt: "If your prayer life had a nickname, what would it be?",
      },
      {
        slug: "tod-dare-001",
        gameKey: T,
        kind: "dare",
        prompt: "Act like Jonah trying to escape from God's assignment.",
      },
      {
        slug: "tod-trivia-001",
        gameKey: T,
        kind: "trivia",
        prompt: "Can someone be genuinely gifted by God but still lack good character? Explain.",
      },
      {
        slug: "tod-grace-001",
        gameKey: T,
        kind: "grace",
        prompt: "You can view the next 5 cards, choose any card amongst them and play your turn",
      },
      {
        slug: "tod-judgement-001",
        gameKey: T,
        kind: "judgement",
        prompt: "Pick the next card and give it to any friend of your choice",
      },
      { slug: "km-jesus", gameKey: M, kind: "match", prompt: "Jesus", pattern: "wave" },
      { slug: "km-faith", gameKey: M, kind: "match", prompt: "Faith", pattern: "zigzag" },
      { slug: "km-grace", gameKey: M, kind: "match", prompt: "Grace", pattern: "squares" },
      { slug: "km-favour", gameKey: M, kind: "match", prompt: "Favour", pattern: "wave" },
      { slug: "km-breakthrough", gameKey: M, kind: "match", prompt: "Breakthrough", pattern: "zigzag" },
      {
        slug: "km-jer-29-11",
        gameKey: M,
        kind: "match",
        prompt: "Jeremiah 29:11",
        reference: "Jeremiah 29:11",
        verseText:
          "For I know the thoughts that I think toward you, saith the LORD, thoughts of peace, and not of evil, to give you an expected end.",
        pattern: "squares",
      },
      {
        slug: "km-matt-5-14",
        gameKey: M,
        kind: "match",
        prompt: "Matthew 5:14",
        reference: "Matthew 5:14",
        verseText: "Ye are the light of the world. A city that is set on an hill cannot be hid.",
        pattern: "wave",
      },
    ];
    await db
      .insert(schema.gameCards)
      .values(cards.map((c) => ({ ...c, isSample: true, active: true })))
      .onConflictDoUpdate({
        target: schema.gameCards.slug,
        set: { prompt: sql`excluded.prompt`, verseText: sql`excluded.verse_text` },
      });

    process.stdout.write("Seed complete.\n");
  } finally {
    await client.end();
  }
}

main().catch((err: unknown) => {
  process.stderr.write(`Seed failed: ${err instanceof Error ? err.message : String(err)}\n`);
  process.exit(1);
});
