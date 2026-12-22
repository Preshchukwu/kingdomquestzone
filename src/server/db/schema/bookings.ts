import { date, index, integer, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

// Relative import on purpose: drizzle-kit loads schema files without tsconfig path aliases.
import { AGE_GROUPS, EVENT_TYPES } from "../../../lib/schemas/booking";

export const BOOKING_STATUSES = ["new", "contacted", "confirmed", "declined", "done"] as const;

export const bookings = pgTable(
  "bookings",
  {
    id: uuid().primaryKey().defaultRandom(),
    fullName: text().notNull(),
    email: text().notNull(),
    phone: text().notNull(),
    eventType: text({ enum: EVENT_TYPES }).notNull(),
    eventDate: date().notNull(),
    guestCount: integer().notNull(),
    ageGroup: text({ enum: AGE_GROUPS }).notNull(),
    city: text().notNull(),
    venue: text(),
    message: text(),
    status: text({ enum: BOOKING_STATUSES }).notNull().default("new"),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [index("bookings_status_idx").on(t.status), index("bookings_event_date_idx").on(t.eventDate)],
);

export type Booking = typeof bookings.$inferSelect;
