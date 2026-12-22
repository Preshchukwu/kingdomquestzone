import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const ROLES = ["customer", "admin"] as const;
export type Role = (typeof ROLES)[number];

/**
 * One row per Supabase auth user (id = auth.users.id).
 * Created by the `on_auth_user_created` trigger (drizzle/0001_rls_and_profile_trigger.sql).
 */
export const profiles = pgTable("profiles", {
  id: uuid().primaryKey(),
  email: text().notNull(),
  fullName: text(),
  phone: text(),
  role: text({ enum: ROLES }).notNull().default("customer"),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp({ withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export type Profile = typeof profiles.$inferSelect;
