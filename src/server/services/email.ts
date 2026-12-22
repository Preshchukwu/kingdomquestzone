import "server-only";

import { and, eq, isNull } from "drizzle-orm";
import { Resend } from "resend";

import { env } from "@/env";
import { formatMoney, type Currency } from "@/lib/money";
import { db } from "@/server/db";
import { orders, type Booking } from "@/server/db/schema";
import { logger } from "@/server/logger";

let resend: Resend | undefined;
const client = () => (resend ??= new Resend(env.RESEND_API_KEY));

const ENTITIES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const escape = (s: string) => s.replace(/[&<>"']/g, (c) => ENTITIES[c] ?? c);

async function send(to: string, subject: string, html: string, event: string) {
  const { error } = await client().emails.send({ from: env.EMAIL_FROM, to, subject, html });
  if (error) {
    logger.error({ event: `${event}.failed`, err: error.message });
    return false;
  }
  return true;
}

/**
 * Order confirmation, sent at most once: `confirmation_sent_at` is claimed atomically first.
 * TODO(phase: shop): replace inline HTML with React Email templates in src/emails/.
 */
export async function sendOrderConfirmation(orderId: string): Promise<void> {
  const [claimed] = await db
    .update(orders)
    .set({ confirmationSentAt: new Date() })
    .where(and(eq(orders.id, orderId), isNull(orders.confirmationSentAt)))
    .returning();
  if (!claimed) return;

  const total = formatMoney(claimed.totalMinor, claimed.currency as Currency);
  const ok = await send(
    claimed.email,
    "Your Kingdom Quest order is confirmed",
    `<h1>Thank you, ${escape(claimed.fullName)}!</h1>
     <p>We've received your payment of <strong>${total}</strong>.</p>
     <p>Order reference: <code>${escape(claimed.txRef)}</code></p>
     <p><a href="${env.NEXT_PUBLIC_SITE_URL}/account/orders">View your order</a></p>
     <p>"A merry heart doeth good like a medicine." (Proverbs 17:22, KJV)</p>`,
    "email.order_confirmation",
  );
  // Release the claim so a later retry can resend.
  if (!ok) await db.update(orders).set({ confirmationSentAt: null }).where(eq(orders.id, orderId));
}

export async function sendBookingNotifications(booking: Booking): Promise<void> {
  const rows: [string, string][] = [
    ["Name", booking.fullName],
    ["Email", booking.email],
    ["Phone", booking.phone],
    ["Event", booking.eventType],
    ["Date", booking.eventDate],
    ["Guests", String(booking.guestCount)],
    ["Ages", booking.ageGroup],
    ["City", booking.city],
    ["Venue", booking.venue ?? "-"],
    ["Message", booking.message ?? "-"],
  ];
  const table = rows.map(([k, v]) => `<tr><th align="left">${k}</th><td>${escape(v)}</td></tr>`).join("");

  await Promise.all([
    send(
      env.EMAIL_ADMIN_TO,
      `New booking request: ${booking.eventType}, ${booking.eventDate}`,
      `<table>${table}</table>`,
      "email.booking_owner",
    ),
    send(
      booking.email,
      "We got your Kingdom Quest booking request",
      `<p>Hi ${escape(booking.fullName)},</p>
       <p>Thanks for inviting Kingdom Quest Zone to your ${escape(booking.eventType)}! Our team will reach out within 2 working days.</p>`,
      "email.booking_customer",
    ),
  ]);
}
