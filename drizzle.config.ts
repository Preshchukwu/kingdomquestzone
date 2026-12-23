import "./scripts/load-env";
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./src/server/db/schema/index.ts",
  out: "./drizzle",
  dialect: "postgresql",
  casing: "snake_case",
  dbCredentials: {
    // Direct (non-pooled) connection for DDL. Placeholder lets `generate` run without a DB.
    url: process.env.DATABASE_URL_DIRECT ?? "postgresql://postgres:postgres@127.0.0.1:54322/postgres",
  },
  // Supabase owns these schemas: never let drizzle-kit diff them.
  schemaFilter: ["public"],
  strict: true,
  verbose: true,
});
