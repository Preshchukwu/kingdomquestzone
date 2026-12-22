import { bookingRequestSchema } from "@/lib/schemas/booking";
import { withRoute } from "@/server/http/route";
import { RULES } from "@/server/ratelimit";
import { createBooking } from "@/server/services/bookings";

/** POST /api/bookings: public "Bring Kingdom Quest to your party" request. */
export const POST = withRoute(
  { access: "public", body: bookingRequestSchema, rateLimit: RULES.bookings, turnstile: true },
  async ({ body }) => {
    // Honeypot filled: pretend success, store nothing.
    if (body.website) return { id: null };
    return createBooking(body);
  },
);
