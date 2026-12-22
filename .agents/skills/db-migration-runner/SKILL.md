---
name: db-migration-runner
description: Change the Kingdom Quest Zone Postgres schema safely with Drizzle ORM and drizzle-kit on Supabase - edit schema, generate and review SQL migrations, enable RLS on new tables, apply locally and in production, seed data, and recover from mistakes. Use for any table/column/index/enum change, seeding, or DB reset.
---

# DB migration runner

Stack: **Supabase Postgres** + **Drizzle ORM** + **drizzle-kit**. The migrations folder is `drizzle/` and it is committed. The schema lives in `src/server/db/schema/*.ts`, one file per domain, re-exported from `index.ts`.

## 0. Setup (once)

`drizzle.config.ts`:

```ts
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./src/server/db/schema/index.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: { url: process.env.DATABASE_URL_DIRECT! }, // direct :5432 connection, NOT the pooler
  strict: true,
  verbose: true,
});
```

`package.json` scripts:

```json
{
  "db:generate": "drizzle-kit generate",
  "db:custom": "drizzle-kit generate --custom",
  "db:migrate": "tsx scripts/migrate.ts",
  "db:seed": "tsx scripts/seed.ts",
  "db:studio": "drizzle-kit studio",
  "db:check": "drizzle-kit check"
}
```

`scripts/migrate.ts` applies migrations with a **direct** connection and exits:

```ts
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";

const url = process.env.DATABASE_URL_DIRECT;
if (!url) throw new Error("DATABASE_URL_DIRECT is required");
const sql = postgres(url, { max: 1 });
await migrate(drizzle(sql), { migrationsFolder: "./drizzle" });
await sql.end();
console.info("migrations applied");
```

Runtime client `src/server/db/index.ts` uses the **pooled** URL (Supavisor transaction mode, port 6543). Prepared statements must be off there:

```ts
import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { env } from "@/env";
import * as schema from "./schema";

const client = postgres(env.DATABASE_URL, { prepare: false, max: 5 });
export const db = drizzle(client, { schema, casing: "snake_case" });
```

Local DB: run `supabase start` and use the printed `postgresql://postgres:postgres@127.0.0.1:54322/postgres` for both URLs.

## 1. Schema conventions

- Table names are plural snake_case. In TS, columns are camelCase, mapped to snake_case by `casing: "snake_case"`.
- Every table has:
  - `id uuid primary key default gen_random_uuid()` (except natural keys like `games.key`);
  - `created_at timestamptz not null default now()`;
  - `updated_at` where rows change.
- Money is `integer` minor units plus `currency text not null default 'NGN'`. Never use `numeric` or `real` for money.
- Status-like columns are `text` + a `CHECK` constraint (or a `pgEnum` when the set is stable). Keep them in sync with the TS unions.
- Foreign keys always declare `onDelete` explicitly. Index every FK column and every column used in a `WHERE` on hot paths (`orders.tx_ref` unique, `orders.user_id`, `entitlements.user_id`, `game_cards (game_key, active)`).
- Unique constraints back idempotency: `orders.tx_ref`, `orders.flw_transaction_id`, `payment_events (provider, provider_event_id)`, `entitlements (user_id, game_key)`.

Example:

```ts
// src/server/db/schema/orders.ts
import { pgTable, uuid, text, integer, timestamp, jsonb, bigint, index, check } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { profiles } from "./profiles";

export const ORDER_STATUSES = [
  "pending",
  "paid",
  "fulfilled",
  "failed",
  "cancelled",
  "refunded",
  "needs_review",
] as const;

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
  (t) => [index().on(t.userId), check("orders_total_nonneg", sql`${t.totalMinor} >= 0`)],
);
```

## 2. The migration loop

1. **Edit the schema** in `src/server/db/schema/*.ts`.
2. **Generate:** `pnpm db:generate --name <verb_noun>` (e.g. `add_match_scores`). This writes `drizzle/NNNN_<name>.sql` plus a snapshot.
3. **Review the SQL by hand.** Look for:
   - accidental `DROP` or `RENAME` (drizzle-kit may ask interactively; renames must be explicit);
   - `NOT NULL` added to an existing table without a default (it will fail on real data, see §3);
   - type changes that rewrite or lock big tables;
   - missing indexes on new FKs.
4. **Add RLS for every new table.** Append it to the generated file, or create a custom migration with `pnpm db:custom --name rls_<table>`:
   ```sql
   ALTER TABLE "match_scores" ENABLE ROW LEVEL SECURITY;
   -- No policies: anon/authenticated get nothing via Supabase REST. The app uses the server connection.
   ```
5. **Apply locally:** `pnpm db:migrate`, then `pnpm db:seed` if seeds changed.
6. **Verify:**
   - `pnpm db:check` (snapshot consistency);
   - `pnpm typecheck && pnpm test`;
   - open `pnpm db:studio` to eyeball the new tables;
   - in the local Supabase dashboard, run `select relname, relrowsecurity from pg_class where relname = '<table>';` and confirm the result is `true`.
7. **Commit** the schema change **and** the generated `drizzle/` files together: `chore(db): add match_scores`.
8. **Production.** CI runs `pnpm db:migrate` against `DATABASE_URL_DIRECT` (production) **before** deploying the app build that depends on it. Agents never run production migrations unless the owner explicitly asks in the current task. If asked, show the SQL first and wait for confirmation.

## 3. Safe-change patterns (expand → migrate → contract)

| Change                  | Do                                                                                                         |
| ----------------------- | ---------------------------------------------------------------------------------------------------------- |
| Add a nullable column   | One migration. Safe.                                                                                       |
| Add a `NOT NULL` column | ① add nullable + default → ② backfill (custom SQL migration) → ③ set `NOT NULL` in a later migration       |
| Rename a column         | ① add new column → ② dual-write in code + backfill → ③ switch reads → ④ drop old column in a later release |
| Drop a column/table     | First remove all code usage and deploy. Drop in a **later** migration.                                     |
| Change status values    | Add new values to the CHECK/enum first. Migrate data. Remove old values later.                             |
| Big backfill            | Batch it (`UPDATE … WHERE id IN (SELECT … LIMIT 1000)`) in a script, not in a single migration statement   |

## 4. Seeding (`scripts/seed.ts`)

- It must be idempotent: upsert by natural key (`products.slug`, `shipping_zones.code`, `games.key`, and a `game_cards` stable key).
- It seeds:
  - `games`: `truth-or-dare`, `kingdom-match`;
  - `products`: the physical deck, both e-versions and the bundle, with `price_minor` = `TODO(owner)` placeholders clearly flagged and `active = false` until real prices are set;
  - `shipping_zones`: placeholders, flagged;
  - **sample cards only** (`is_sample = true`), taken from `docs/brand/` (e.g. Truth: "If your prayer life had a nickname, what would it be?"; Dare: "Act like Jonah trying to escape from God's assignment."; Trivia: "Can someone be genuinely gifted by God but still lack good character? Explain."; plus the Grace and Judgement Day rule cards; match words: Jesus, Faith, Grace, Favour, Breakthrough, Jeremiah 29:11, Matthew 5:14, with KJV verse text).
- Full decks are loaded by the owner through the admin editor or a private CSV import script (`scripts/import-cards.ts <file>`). Never commit full deck content files to the repo.
- Seeding must refuse to run if `NODE_ENV === "production"` unless passed `--allow-production`.

## 5. Recovery

- **A migration failed locally:** fix the schema, delete the unapplied generated file and its snapshot entry (`drizzle-kit drop`), regenerate, then reset the local DB with `supabase db reset`, re-migrate and re-seed.
- **Never edit a migration that has already been applied** anywhere shared (staging or production). Write a new forward migration instead.
- **Production problem:** roll **forward** with a corrective migration. Before any destructive production migration, confirm that a Supabase backup or PITR point exists and note its time in the PR.
- **Drift** (`db:check` complains): regenerate from the current schema and reconcile. Never hand-edit snapshot JSON.

## Never

- Never run `drizzle-kit push` against anything except a throwaway local DB.
- Never connect migrations through the pooler (`:6543`).
- Never create a table without enabling RLS in the same PR.
- Never put secrets or real customer data in seeds.
