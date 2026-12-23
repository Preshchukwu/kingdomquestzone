import { describe, expect, it } from "vitest";

import { cn } from "./cn";

describe("cn", () => {
  it("keeps custom type-scale sizes alongside colours", () => {
    expect(cn("text-h2 font-bold", "text-kq-navy")).toBe("text-h2 font-bold text-kq-navy");
  });
  it("still lets a later size override an earlier one", () => {
    expect(cn("text-h2", "text-h3")).toBe("text-h3");
  });
});
