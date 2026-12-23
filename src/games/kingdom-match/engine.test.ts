import { describe, expect, it } from "vitest";

import {
  createBoard,
  elapsedMs,
  flip,
  formatClock,
  initialState,
  isBetterScore,
  isWon,
  leaders,
  pickPairs,
  resolveMiss,
  shuffle,
} from "./engine";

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

describe("kingdom match multiplayer", () => {
  it("scores a match for the current player, who goes again", () => {
    let s = initialState(createBoard(["a", "b"]), ["Ada", "Tobi"]);
    s = flip(flip(s, 0, 0), 1, 0);
    expect(s.scores).toEqual([1, 0]);
    expect(s.turn).toBe(0);
  });

  it("passes the turn after a miss is resolved, wrapping round", () => {
    let s = initialState(createBoard(["a", "b", "c"]), ["Ada", "Tobi"]);
    s = resolveMiss(flip(flip(s, 0, 0), 2, 0));
    expect(s.turn).toBe(1);
    s = resolveMiss(flip(flip(s, 0, 0), 2, 0));
    expect(s.turn).toBe(0);
  });

  it("reports the leader, or several on a tie", () => {
    let s = initialState(createBoard(["a", "b"]), ["Ada", "Tobi"]);
    s = flip(flip(s, 0, 0), 1, 0); // Ada finds a pair
    expect(leaders(s)).toEqual([0]);
    const tie = { ...s, scores: [1, 1] };
    expect(leaders(tie)).toEqual([0, 1]);
  });

  it("solo games default to one player", () => {
    const s = initialState(createBoard(["a"]));
    expect(s.players).toEqual(["You"]);
    expect(s.scores).toEqual([0]);
  });
});

describe("kingdom match helpers", () => {
  it("picks the requested number of distinct pairs", () => {
    const ids = ["a", "b", "c", "d", "e"];
    const picked = pickPairs(ids, 3, seeded(7));
    expect(picked).toHaveLength(3);
    expect(new Set(picked).size).toBe(3);
    expect(pickPairs(ids, 10)).toHaveLength(5);
  });

  it("ranks best scores by moves, then time", () => {
    expect(isBetterScore({ moves: 10, ms: 50_000 }, null)).toBe(true);
    expect(isBetterScore({ moves: 9, ms: 90_000 }, { moves: 10, ms: 30_000 })).toBe(true);
    expect(isBetterScore({ moves: 10, ms: 29_000 }, { moves: 10, ms: 30_000 })).toBe(true);
    expect(isBetterScore({ moves: 10, ms: 31_000 }, { moves: 10, ms: 30_000 })).toBe(false);
  });
});
