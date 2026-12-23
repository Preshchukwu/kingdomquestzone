import { describe, expect, it } from "vitest";

import {
  chooseGrace,
  draw,
  finishTurn,
  giveJudgement,
  initialState,
  revealAnswer,
  shuffle,
  type TodCard,
} from "./engine";

const c = (id: string, type: TodCard["type"] = "truth", answer?: string): TodCard => ({ id, type, text: id, answer });
const ids = (cards: readonly TodCard[]) => cards.map((x) => x.id);

describe("truth or dare engine", () => {
  it("draws the top card for the current player and passes the turn round the circle", () => {
    let s = initialState([c("t1"), c("d1", "dare"), c("t2")], ["Ada", "Tobi"]);
    s = draw(s);
    expect(s.phase).toBe("playing");
    expect(s.current).toMatchObject({ player: 0, via: "draw", card: { id: "t1" } });
    s = finishTurn(s);
    expect(s.turn).toBe(1);
    s = finishTurn(draw(s));
    expect(s.turn).toBe(0);
    expect(s.played).toBe(2);
  });

  it("keeps trivia answers hidden until revealed", () => {
    let s = draw(initialState([c("q1", "trivia", "Peter")]));
    expect(s.current?.answerShown).toBe(false);
    s = revealAnswer(s);
    expect(s.current?.answerShown).toBe(true);
  });

  it("Grace: offers the next 5, plays the chosen one, and the other 4 keep their order", () => {
    const deck = [c("g", "grace"), c("a"), c("b"), c("c"), c("d"), c("e"), c("f")];
    let s = draw(initialState(deck, ["Ada", "Tobi"]));
    expect(s.phase).toBe("grace");
    expect(ids(s.options)).toEqual(["a", "b", "c", "d", "e"]);
    s = chooseGrace(s, 2);
    expect(s.phase).toBe("playing");
    expect(s.current).toMatchObject({ player: 0, via: "grace", card: { id: "c" } });
    expect(ids(s.deck)).toEqual(["a", "b", "d", "e", "f"]);
  });

  it("Grace near the end offers only what is left", () => {
    const s = draw(initialState([c("g", "grace"), c("a"), c("b")]));
    expect(ids(s.options)).toEqual(["a", "b"]);
  });

  it("Grace with nothing left just ends the turn", () => {
    let s = draw(initialState([c("g", "grace")], ["Ada", "Tobi"]));
    expect(s.options).toEqual([]);
    s = finishTurn(s);
    expect(s.phase).toBe("finished");
  });

  it("Judgement Day: the next card goes to the chosen player; turn order continues from the drawer", () => {
    let s = draw(initialState([c("j", "judgement"), c("d1", "dare"), c("t1")], ["Ada", "Tobi", "Zee"]));
    expect(s.phase).toBe("judgement");
    s = giveJudgement(s, 2);
    expect(s.current).toMatchObject({ player: 2, via: "judgement", card: { id: "d1" } });
    s = finishTurn(s);
    expect(s.turn).toBe(1);
    expect(ids(s.deck)).toEqual(["t1"]);
  });

  it("Judgement Day can hand over Grace, which the target then uses", () => {
    let s = draw(initialState([c("j", "judgement"), c("g", "grace"), c("a")], ["Ada", "Tobi"]));
    s = giveJudgement(s, 1);
    expect(s.phase).toBe("grace");
    expect(s.current?.player).toBe(1);
    s = chooseGrace(s, 0);
    expect(s.current).toMatchObject({ player: 1, card: { id: "a" } });
  });

  it("Grace can pick Judgement Day", () => {
    let s = draw(initialState([c("g", "grace"), c("a"), c("j", "judgement"), c("b")], ["Ada", "Tobi"]));
    s = chooseGrace(s, 1);
    expect(s.phase).toBe("judgement");
    s = giveJudgement(s, 1);
    expect(s.current).toMatchObject({ player: 1, card: { id: "a" } });
  });

  it("finishes when the deck runs out, and ignores out-of-phase actions", () => {
    let s = initialState([c("t1")]);
    expect(finishTurn(s)).toBe(s);
    s = draw(s);
    expect(draw(s)).toBe(s);
    expect(chooseGrace(s, 0)).toBe(s);
    s = finishTurn(s);
    expect(s.phase).toBe("finished");
    expect(draw(s)).toBe(s);
  });

  it("works without player names (one shared phone)", () => {
    let s = draw(initialState([c("j", "judgement"), c("t1")]));
    s = giveJudgement(s, 5);
    expect(s.current?.player).toBe(0);
  });

  it("shuffles without losing cards", () => {
    expect(shuffle([1, 2, 3, 4]).sort()).toEqual([1, 2, 3, 4]);
  });
});

describe("preview deck", () => {
  it("matches the physical deck's mix and has unique ids", async () => {
    const { TOD_DECK } = await import("@/content/truth-or-dare-deck");
    const count = (t: string) => TOD_DECK.filter((x) => x.type === t).length;
    expect(TOD_DECK).toHaveLength(40);
    expect([count("truth"), count("dare"), count("trivia"), count("grace"), count("judgement")]).toEqual([
      15, 15, 8, 1, 1,
    ]);
    expect(new Set(TOD_DECK.map((x) => x.id)).size).toBe(40);
    expect(TOD_DECK.every((x) => x.text.length > 0)).toBe(true);
  });
});
