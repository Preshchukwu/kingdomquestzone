/**
 * Truth or Dare: Spirit Quest rules (AGENTS.md §1). Pure and framework-free.
 *
 *  - Truth / Dare / Trivia: draw the top card and play it. Trivia answers stay hidden until revealed.
 *  - Grace: look at the next 5 cards, choose any one and play it; the other 4 stay in the deck in
 *    their original order.
 *  - Judgement Day: draw the next card and give it to any player you choose, who must play it.
 *
 * Turns pass round the circle from the player who drew, whoever ended up playing the card.
 */
export type Rng = () => number;

export type TodCardType = "truth" | "dare" | "trivia" | "grace" | "judgement";

export type TodCard = { id: string; type: TodCardType; text: string; answer?: string };

export type Phase =
  /** Waiting for the current player to draw. */
  | "ready"
  /** A card is face up and being played by `current.player`. */
  | "playing"
  /** Grace: choosing one of `options`. */
  | "grace"
  /** Judgement Day: choosing who gets the next card. */
  | "judgement"
  /** The deck is used up. */
  | "finished";

export type Current = {
  card: TodCard;
  /** Who must play it (index into players; 0 when playing without names). */
  player: number;
  /** How the card arrived: drawn normally, picked with Grace, or handed over on Judgement Day. */
  via: "draw" | "grace" | "judgement";
  answerShown: boolean;
};

export type TodState = {
  /** Cards still to come, top of the deck first. */
  deck: readonly TodCard[];
  players: readonly string[];
  turn: number;
  phase: Phase;
  current: Current | null;
  /** Grace choices (the next up to 5 cards). */
  options: readonly TodCard[];
  played: number;
};

export function shuffle<T>(items: readonly T[], rng: Rng = Math.random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

export const GRACE_PEEK = 5;

export function initialState(deck: readonly TodCard[], players: readonly string[] = []): TodState {
  return { deck, players, turn: 0, phase: deck.length ? "ready" : "finished", current: null, options: [], played: 0 };
}

/** Put a card in front of `player`, handling the two special cards. */
function play(s: TodState, card: TodCard, player: number, via: Current["via"]): TodState {
  const current: Current = { card, player, via, answerShown: false };
  if (card.type === "grace") {
    return { ...s, current, phase: "grace", options: s.deck.slice(0, GRACE_PEEK) };
  }
  if (card.type === "judgement") return { ...s, current, phase: "judgement", options: [] };
  return { ...s, current, phase: "playing", options: [] };
}

/** The current player draws the top card. */
export function draw(s: TodState): TodState {
  if (s.phase !== "ready") return s;
  const [top, ...rest] = s.deck;
  if (!top) return { ...s, phase: "finished" };
  return play({ ...s, deck: rest, played: s.played + 1 }, top, s.turn, "draw");
}

/** Grace: take option `index` out of the deck (the others keep their order) and play it. */
export function chooseGrace(s: TodState, index: number): TodState {
  if (s.phase !== "grace" || !s.current) return s;
  const chosen = s.options[index];
  if (!chosen) return s;
  const deck = s.deck.filter((c) => c.id !== chosen.id);
  return play({ ...s, deck, played: s.played + 1 }, chosen, s.current.player, "grace");
}

/** Judgement Day: the next card goes to `target`, who must play it. */
export function giveJudgement(s: TodState, target: number): TodState {
  if (s.phase !== "judgement" || !s.current) return s;
  const [next, ...rest] = s.deck;
  if (!next) return { ...s, current: null, phase: "finished" };
  const player = s.players.length ? Math.min(Math.max(0, target), s.players.length - 1) : 0;
  return play({ ...s, deck: rest, played: s.played + 1 }, next, player, "judgement");
}

export function revealAnswer(s: TodState): TodState {
  return s.current && s.phase === "playing" ? { ...s, current: { ...s.current, answerShown: true } } : s;
}

/** Card played (or a Grace/Judgement with nothing left to give): next player's turn. */
export function finishTurn(s: TodState): TodState {
  if (s.phase === "ready" || s.phase === "finished") return s;
  const turn = s.players.length ? (s.turn + 1) % s.players.length : 0;
  return { ...s, current: null, options: [], turn, phase: s.deck.length ? "ready" : "finished" };
}

export const cardsLeft = (s: TodState) => s.deck.length;
