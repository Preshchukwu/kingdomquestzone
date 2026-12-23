import { describe, expect, it } from "vitest";

import { DIFFICULTIES } from "@/content/kingdom-match-deck";
import { cleanPlayers, createGameStore } from "./game-store";

describe("kingdom match game store", () => {
  it("deals a board sized by difficulty", () => {
    const store = createGameStore();
    store.getState().setSettings({ difficulty: "hard" });
    store.getState().start();
    expect(store.getState().phase).toBe("playing");
    expect(store.getState().game.cards).toHaveLength(DIFFICULTIES.hard.pairs * 2);
  });

  it("plays a whole solo game to the finish and records a best", () => {
    const store = createGameStore();
    store.getState().setSettings({ difficulty: "easy", players: ["Ada"] });
    store.getState().start();
    const cards = store.getState().game.cards;
    const seen = new Set<string>();
    cards.forEach((c, i) => {
      if (seen.has(c.pairId)) return;
      seen.add(c.pairId);
      const j = cards.findIndex((d, k) => k !== i && d.pairId === c.pairId);
      store.getState().flip(i);
      store.getState().flip(j);
    });
    const s = store.getState();
    expect(s.phase).toBe("finished");
    expect(s.game.moves).toBe(DIFFICULTIES.easy.pairs);
    expect(s.newBest).toBe(true);
    expect(s.best.easy?.moves).toBe(DIFFICULTIES.easy.pairs);
  });

  it("cleans player names", () => {
    expect(cleanPlayers([])).toEqual(["You"]);
    expect(cleanPlayers(["  "])).toEqual(["You"]);
    expect(cleanPlayers(["Ada", " ", "A very very long name indeed!"])).toEqual([
      "Ada",
      "Player 2",
      "A very very long nam",
    ]);
  });
});
