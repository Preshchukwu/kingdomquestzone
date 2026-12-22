import { describe, expect, it } from "vitest";

import { createBoard, elapsedMs, flip, formatClock, initialState, isWon, resolveMiss, shuffle } from "./engine";

/** Deterministic LCG for tests. */
const seeded = (seed: number) => () => (seed = (seed * 1664525 + 1013904223) % 2 ** 32) / 2 ** 32;

describe("kingdom match engine", () => {
  it("creates two cards per pair and shuffles deterministically with a seed", () => {
    const board = createBoard(["a", "b", "c"], seeded(1));
    expect(board).toHaveLength(6);
    expect(board.filter((c) => c.pairId === "a")).toHaveLength(2);
    expect(createBoard(["a", "b", "c"], seeded(1))).toEqual(board);
    expect(shuffle([1, 2, 3])).toHaveLength(3);
  });

  it("matches a pair, counts one move, and starts the clock on the first flip", () => {
    let s = initialState(createBoard(["a", "b"])); // unshuffled: a-a, a-b, b-a, b-b
    s = flip(s, 0, 1000);
    expect(s.startedAt).toBe(1000);
    s = flip(s, 1, 1500);
    expect(s.matched).toEqual(["a"]);
    expect(s.moves).toBe(1);
    expect(s.lastMatch).toBe("a");
  });

  it("keeps a miss open until resolved and ignores flips meanwhile", () => {
    let s = initialState(createBoard(["a", "b"]));
    s = flip(flip(s, 0, 0), 2, 0);
    expect(s.open).toEqual([0, 2]);
    expect(flip(s, 3, 0)).toBe(s);
    s = resolveMiss(s);
    expect(s.open).toEqual([]);
    expect(s.moves).toBe(1);
  });

  it("ignores flipping the same or a matched card", () => {
    let s = initialState(createBoard(["a", "b"]));
    s = flip(s, 0, 0);
    expect(flip(s, 0, 0)).toBe(s);
    s = flip(s, 1, 0);
    expect(flip(s, 0, 0)).toBe(s);
  });

  it("wins when all pairs are matched and freezes the clock", () => {
    let s = initialState(createBoard(["a", "b"]));
    s = flip(flip(s, 0, 0), 1, 1000);
    s = flip(flip(s, 2, 2000), 3, 65_000);
    expect(isWon(s)).toBe(true);
    expect(elapsedMs(s, 999_999)).toBe(65_000);
    expect(formatClock(65_000)).toBe("1:05");
  });
});
