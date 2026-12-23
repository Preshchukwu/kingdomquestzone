import { describe, expect, it } from "vitest";

import { bookingMessage, formatEventDate, whatsappLink } from "./whatsapp";

describe("whatsapp", () => {
  it("builds a click-to-chat link with the text encoded", () => {
    expect(whatsappLink(undefined, "+234 803 123 4567")).toBe("https://wa.me/2348031234567");
    expect(whatsappLink("Hi & hello?", "2348031234567")).toBe("https://wa.me/2348031234567?text=Hi%20%26%20hello%3F");
  });

  it("formats the event date without time-zone drift", () => {
    expect(formatEventDate("2027-02-14")).toBe("Sunday, 14 February 2027");
    expect(formatEventDate("not-a-date")).toBe("not-a-date");
  });

  it("writes the booking message, with optional venue and note", () => {
    const base = {
      fullName: "Ada",
      eventType: "Youth meeting",
      eventDate: "2027-02-14",
      guestCount: 40,
      ageGroup: "Teens",
      city: "Lagos",
    };
    const short = bookingMessage(base);
    expect(short).toContain("*Name:* Ada");
    expect(short).toContain("*Guests:* about 40");
    expect(short).toContain("*Where:* Lagos");
    expect(short.split("\n").at(-1)).toBe("*Where:* Lagos");
    const full = bookingMessage({ ...base, venue: "Church hall", message: "Starts at 4pm" });
    expect(full).toContain("*Where:* Church hall, Lagos");
    expect(full.endsWith("\n\nStarts at 4pm")).toBe(true);
  });
});
