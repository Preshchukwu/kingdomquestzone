import { describe, expect, it } from "vitest";

import { formatMoney, sumMinor, toMajor, toMinor } from "./money";

describe("money", () => {
  it("converts between major and minor units without float drift", () => {
    expect(toMinor(4500.1)).toBe(450010);
    expect(toMinor(0.1 + 0.2)).toBe(30);
    expect(toMajor(450010)).toBe(4500.1);
  });

  it("sums minor amounts", () => {
    expect(sumMinor([100, 250, 50])).toBe(400);
  });

  it("formats NGN", () => {
    expect(formatMoney(450000, "NGN")).toMatch(/4,500/);
  });

  it("rejects non-integer minor amounts", () => {
    expect(() => formatMoney(10.5, "NGN")).toThrow();
  });
});
