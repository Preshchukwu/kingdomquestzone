import { z } from "zod";

export const EVENT_TYPES = ["birthday", "youth-meeting", "church-social", "wedding", "corporate", "other"] as const;

export const AGE_GROUPS = ["teens", "young-adults", "mixed", "church-group", "couples"] as const;

/** Normalise Nigerian numbers to E.164 (+234…). Accepts 080…, 234…, +234… */
export function normaliseNgPhone(raw: string): string {
  const digits = raw.replace(/[^\d+]/g, "");
  if (digits.startsWith("+")) return digits;
  if (digits.startsWith("234")) return `+${digits}`;
  if (digits.startsWith("0")) return `+234${digits.slice(1)}`;
  return `+${digits}`;
}

/** Shared by the booking form (client) and POST /api/bookings (server). */
export const bookingRequestSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z
    .email()
    .max(254)
    .transform((v) => v.toLowerCase()),
  phone: z
    .string()
    .trim()
    .min(7)
    .max(20)
    .transform(normaliseNgPhone)
    .pipe(z.string().regex(/^\+\d{8,15}$/, "Enter a valid phone number")),
  eventType: z.enum(EVENT_TYPES),
  eventDate: z.iso.date(),
  guestCount: z.coerce.number().int().min(2).max(500),
  ageGroup: z.enum(AGE_GROUPS),
  city: z.string().trim().min(2).max(80),
  venue: z.string().trim().max(160).optional(),
  message: z.string().trim().max(2000).optional(),
  turnstileToken: z.string().min(1).max(2048),
  /** Honeypot: must stay empty. */
  website: z.string().max(0).optional(),
});

export type BookingRequest = z.infer<typeof bookingRequestSchema>;
