import { describe, expect, it } from "vitest";

import { cleanNames, createTodStore } from "./store";

describe("truth or dare store", () => {
  it("deals the whole deck and plays a turn", () => {
    const store = createTodStore();
    store.getState().setSettings({ players: ["Ada", " ", "Tobi"] });
    store.getState().start();
    expect(store.getState().game.players).toEqual(["Ada", "Tobi"]);
    expect(store.getState().game.deck).toHaveLength(40);
    store.getState().draw();
    expect(store.getState().game.played).toBe(1);
    expect(["playing", "grace", "judgement"]).toContain(store.getState().game.phase);
  });

  it("can play through the entire deck", () => {
    const store = createTodStore();
    store.getState().setSettings({ players: ["Ada", "Tobi"] });
    store.getState().start();
    for (let guard = 0; guard < 200 && store.getState().game.phase !== "finished"; guard++) {
      const { phase } = store.getState().game;
      if (phase === "ready") store.getState().draw();
      else if (phase === "grace") {
        if (store.getState().game.options.length) store.getState().chooseGrace(0);
        else store.getState().finishTurn();
      } else if (phase === "judgement") store.getState().giveJudgement(1);
      else store.getState().finishTurn();
    }
    expect(store.getState().game.phase).toBe("finished");
    expect(store.getState().game.played).toBe(40);
  });

  it("cleans names", () => {
    expect(cleanNames(["", "  Ada ", "x".repeat(30)])).toEqual(["Ada", "x".repeat(20)]);
  });
});
