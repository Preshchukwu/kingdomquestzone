import { describe, expect, it } from "vitest";

import { safeNext } from "./safe-next";

describe("safeNext", () => {
  it("keeps same-site paths", () => {
    expect(safeNext("/play")).toBe("/play");
    expect(safeNext("/games/kingdom-match?x=1")).toBe("/games/kingdom-match?x=1");
  });
  it("falls back for anything else", () => {
    for (const bad of [null, "", "https://evil.com", "//evil.com", "/\\evil.com", "/sign-in?next=/x", "play"]) {
      expect(safeNext(bad)).toBe("/account");
    }
  });
});
