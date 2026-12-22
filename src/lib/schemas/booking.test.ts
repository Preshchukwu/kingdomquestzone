import { describe, expect, it } from "vitest";

import { bookingRequestSchema, normaliseNgPhone } from "./booking";

const valid = {
  fullName: "Ada Obi",
  email: "Ada@Example.com",
  phone: "0803 123 4567",
  eventType: "birthday",
  eventDate: "2027-03-14",
  guestCount: "30",
  ageGroup: "teens",
  city: "Lagos",
  turnstileToken: "tok",
};

describe("booking schema", () => {
  it("normalises Nigerian phone numbers", () => {
    expect(normaliseNgPhone("08031234567")).toBe("+2348031234567");
    expect(normaliseNgPhone("2348031234567")).toBe("+2348031234567");
  });

  it("parses and normalises a valid request", () => {
    const out = bookingRequestSchema.parse(valid);
    expect(out.email).toBe("ada@example.com");
    expect(out.phone).toBe("+2348031234567");
    expect(out.guestCount).toBe(30);
  });

  it("rejects a filled honeypot", () => {
    expect(bookingRequestSchema.safeParse({ ...valid, website: "spam" }).success).toBe(false);
  });
});
