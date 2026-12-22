import { describe, expect, it } from "vitest";

import { formatDuration, PLANNER_GAMES, suggestedMinutes } from "./party-planner";

describe("party planner", () => {
  it("keeps suggested time between 1 and 3 hours in 15-minute steps", () => {
    for (let n = 2; n <= 100; n++) {
      const m = suggestedMinutes(n);
      expect(m).toBeGreaterThanOrEqual(60);
      expect(m).toBeLessThanOrEqual(180);
      expect(m % 15).toBe(0);
    }
  });

  it("splits big groups into teams for Truth or Dare", () => {
    const tod = PLANNER_GAMES.find((g) => g.key === "truth-or-dare")!;
    expect(tod.fit(10).status).toBe("fits");
    expect(tod.fit(40).status).toBe("teams");
  });

  it("formats durations", () => {
    expect(formatDuration(60)).toBe("1 hour");
    expect(formatDuration(90)).toBe("1h 30m");
  });
});
