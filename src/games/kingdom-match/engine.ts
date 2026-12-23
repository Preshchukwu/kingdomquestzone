/**
 * Kingdom Match rules (AGENTS.md §1), pure and framework-free so the demo and the full game share them.
 * Flip two cards per move: a pair stays face-up, a miss flips back (after `resolveMiss`).
 * Multiplayer (local, pass-and-play): players take turns; a match scores a point and the same player
 * goes again; a miss passes the turn. TODO(owner): confirm "match = go again" (the classic rule).
 */
export type Rng = () => number;

export type BoardCard = { key: string; pairId: string };

export type MatchState = {
  cards: readonly BoardCard[];
  /** Indices currently face-up and not yet matched (0–2). */
  open: readonly number[];
  matched: readonly string[];
  moves: number;
  startedAt: number | null;
  finishedAt: number | null;
  /** Pair id of the most recent successful match, for the verse reveal. */
  lastMatch: string | null;
  /** Player names in turn order (one entry = solo). */
  players: readonly string[];
  /** Pairs found per player, same order as `players`. */
  scores: readonly number[];
  /** Index into `players` of whoever flips next. */
  turn: number;
};

/** Fisher–Yates with an injectable RNG (tests pass a seeded one). */
export function shuffle<T>(items: readonly T[], rng: Rng = Math.random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

export function createBoard(pairIds: readonly string[], rng?: Rng): BoardCard[] {
  const cards = pairIds.flatMap((pairId) => [
    { key: `${pairId}-a`, pairId },
    { key: `${pairId}-b`, pairId },
  ]);
  return rng ? shuffle(cards, rng) : cards;
}

export function initialState(cards: readonly BoardCard[], players: readonly string[] = ["You"]): MatchState {
  const names = players.length > 0 ? players : ["You"];
  return {
    cards,
    open: [],
    matched: [],
    moves: 0,
    startedAt: null,
    finishedAt: null,
    lastMatch: null,
    players: names,
    scores: names.map(() => 0),
    turn: 0,
  };
}

/** Choose `count` pairs at random from a deck (all of them if the deck is smaller). */
export function pickPairs(pairIds: readonly string[], count: number, rng: Rng = Math.random): string[] {
  return shuffle(pairIds, rng).slice(0, Math.max(0, count));
}

export const isFaceUp = (s: MatchState, i: number) => {
  const card = s.cards[i];
  return Boolean(card && (s.open.includes(i) || s.matched.includes(card.pairId)));
};

/** Two cards are open and they don't match: the UI waits, then calls resolveMiss. */
export const isPendingMiss = (s: MatchState) => s.open.length === 2;

export const isWon = (s: MatchState) => s.cards.length > 0 && s.matched.length * 2 === s.cards.length;

export function flip(s: MatchState, index: number, now: number): MatchState {
  const card = s.cards[index];
  if (!card || s.finishedAt !== null || isPendingMiss(s) || isFaceUp(s, index)) return s;

  const startedAt = s.startedAt ?? now;
  if (s.open.length === 0) return { ...s, open: [index], startedAt };

  const first = s.cards[s.open[0]!]!;
  const moves = s.moves + 1;
  if (first.pairId === card.pairId) {
    const matched = [...s.matched, card.pairId];
    const won = matched.length * 2 === s.cards.length;
    const scores = s.scores.map((n, p) => (p === s.turn ? n + 1 : n));
    return { ...s, open: [], matched, moves, scores, startedAt, lastMatch: card.pairId, finishedAt: won ? now : null };
  }
  return { ...s, open: [s.open[0]!, index], moves, startedAt };
}

/** Flip a missed pair back and pass the turn to the next player. */
export function resolveMiss(s: MatchState): MatchState {
  return isPendingMiss(s) ? { ...s, open: [], turn: (s.turn + 1) % s.players.length } : s;
}

/** Indices of the player(s) with the most pairs (more than one = a tie). */
export function leaders(s: MatchState): number[] {
  const top = Math.max(...s.scores);
  return s.scores.flatMap((n, i) => (n === top ? [i] : []));
}

export type BestScore = { moves: number; ms: number };

/** Solo records: fewer moves wins; equal moves → faster time wins. */
export function isBetterScore(next: BestScore, best: BestScore | null | undefined): boolean {
  if (!best) return true;
  return next.moves < best.moves || (next.moves === best.moves && next.ms < best.ms);
}

export function elapsedMs(s: MatchState, now: number): number {
  if (s.startedAt === null) return 0;
  return (s.finishedAt ?? now) - s.startedAt;
}

export function formatClock(ms: number): string {
  const total = Math.floor(ms / 1000);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}
