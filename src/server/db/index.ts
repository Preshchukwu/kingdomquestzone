import "server-only";

import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import { env } from "@/env";
import * as schema from "./schema";

function createDb() {
  // Pooled Supavisor connection (transaction mode): prepared statements must be off.
  const client = postgres(env.DATABASE_URL, { prepare: false, max: 5 });
  return drizzle(client, { schema, casing: "snake_case" });
}

type Db = ReturnType<typeof createDb>;

// Reuse one client across hot reloads in dev.
const globalForDb = globalThis as unknown as { __kqDb?: Db };

/** Lazily created so importing this module never needs env until a query runs. */
export const db: Db = new Proxy({} as Db, {
  get(_target, key) {
    globalForDb.__kqDb ??= createDb();
    return Reflect.get(globalForDb.__kqDb, key);
  },
});

/** The transaction handle passed to `db.transaction(async (tx) => …)`. */
export type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];
