import { WHATSAPP_NUMBER } from "@/content/site";

/** Click-to-chat link (https://wa.me): opens the WhatsApp app on phones and WhatsApp Web on laptops. */
export function whatsappLink(text?: string, number: string = WHATSAPP_NUMBER): string {
  const base = `https://wa.me/${number.replace(/\D/g, "")}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

export const GENERAL_CHAT_TEXT = "Hi Kingdom Quest! I'd like to ask about booking you for an event.";

export type BookingDetails = {
  fullName: string;
  eventType: string;
  /** YYYY-MM-DD */
  eventDate: string;
  guestCount: number;
  ageGroup: string;
  city: string;
  venue?: string;
  message?: string;
};

/** "2027-02-14" → "Sunday, 14 February 2027" (no time-zone drift: the date is read as UTC). */
export function formatEventDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** The pre-filled booking message the customer sends us on WhatsApp. Labels are already human-readable. */
export function bookingMessage(b: BookingDetails): string {
  const lines = [
    "Hi Kingdom Quest! I'd like to book you for an event 🎉",
    "",
    `*Name:* ${b.fullName}`,
    `*Event:* ${b.eventType}`,
    `*Date:* ${formatEventDate(b.eventDate)}`,
    `*Guests:* about ${b.guestCount}`,
    `*Who's coming:* ${b.ageGroup}`,
    `*Where:* ${b.venue ? `${b.venue}, ${b.city}` : b.city}`,
  ];
  if (b.message) lines.push("", b.message);
  return lines.join("\n");
}
