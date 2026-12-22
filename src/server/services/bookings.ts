import "server-only";

import type { BookingRequest } from "@/lib/schemas/booking";
import { db } from "@/server/db";
import { bookings } from "@/server/db/schema";
import { logger } from "@/server/logger";
import { sendBookingNotifications } from "./email";

export async function createBooking(input: BookingRequest) {
  const [row] = await db
    .insert(bookings)
    .values({
      fullName: input.fullName,
      email: input.email,
      phone: input.phone,
      eventType: input.eventType,
      eventDate: input.eventDate,
      guestCount: input.guestCount,
      ageGroup: input.ageGroup,
      city: input.city,
      venue: input.venue ?? null,
      message: input.message ?? null,
    })
    .returning();
  if (!row) throw new Error("createBooking: insert returned no row");

  logger.info({ event: "booking.created", bookingId: row.id });
  await sendBookingNotifications(row).catch((err: unknown) =>
    logger.error({ event: "booking.notify_failed", bookingId: row.id, err: String(err) }),
  );
  return { id: row.id };
}
