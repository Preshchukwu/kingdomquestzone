"use client";

import { createStore } from "zustand/vanilla";

import { DIFFICULTIES, MATCH_DECK, type Difficulty } from "@/content/kingdom-match-deck";
import {
  createBoard,
  elapsedMs,
  flip,
  initialState,
  isBetterScore,
  pickPairs,
  resolveMiss,
  type BestScore,
  type MatchState,
} from "./engine";

export type GameSettings = {
  difficulty: Difficulty;
  /** One name = solo. */
  players: string[];
  /** Show the verse each time a pair is found. */
  showVerses: boolean;
};

export type GamePhase = "setup" | "playing" | "finished";

type GameStore = {
  phase: GamePhase;
  settings: GameSettings;
  game: MatchState;
  /** Solo only: true when the finished game beat the saved best for its difficulty. */
  newBest: boolean;
  best: Partial<Record<Difficulty, BestScore>>;
  setSettings: (patch: Partial<GameSettings>) => void;
  /** Deal a fresh board with the current settings. Call from handlers/effects only (Math.random). */
  start: () => void;
  flip: (index: number) => void;
  resolveMiss: () => void;
  toSetup: () => void;
  /** Read saved best scores + last settings from this device (call once, on mount). */
  loadSaved: () => void;
};

const SETTINGS_KEY = "kq:km:settings:v1";
const BEST_KEY = "kq:km:best:v1";

export const DEFAULT_SETTINGS: GameSettings = { difficulty: "medium", players: ["You"], showVerses: true };

function read<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage blocked: nothing to remember
  }
}

/** Clean player names: trimmed, 1–20 chars, defaults for blanks. */
export function cleanPlayers(names: readonly string[]): string[] {
  if (names.length <= 1) return [names[0]?.trim().slice(0, 20) || "You"];
  return names.map((n, i) => n.trim().slice(0, 20) || `Player ${i + 1}`);
}

export function createGameStore() {
  return createStore<GameStore>()((set, get) => ({
    phase: "setup",
    settings: DEFAULT_SETTINGS,
    // Placeholder board until start() deals one (keeps the first render deterministic).
    game: initialState(createBoard([])),
    newBest: false,
    best: {},

    setSettings: (patch) => {
      const settings = { ...get().settings, ...patch };
      set({ settings });
      write(SETTINGS_KEY, settings);
    },

    start: () => {
      const { settings } = get();
      const players = cleanPlayers(settings.players);
      const ids = pickPairs(
        MATCH_DECK.map((p) => p.id),
        DIFFICULTIES[settings.difficulty].pairs,
      );
      set({ phase: "playing", newBest: false, game: initialState(createBoard(ids, Math.random), players) });
    },

    flip: (index) => {
      const { game, settings, best } = get();
      const next = flip(game, index, Date.now());
      if (next === game) return;
      if (next.finishedAt === null) {
        set({ game: next });
        return;
      }
      // Finished: record a solo best for this difficulty.
      let newBest = false;
      let nextBest = best;
      if (next.players.length === 1) {
        const score = { moves: next.moves, ms: elapsedMs(next, next.finishedAt) };
        if (isBetterScore(score, best[settings.difficulty])) {
          newBest = true;
          nextBest = { ...best, [settings.difficulty]: score };
          write(BEST_KEY, nextBest);
        }
      }
      set({ game: next, phase: "finished", newBest, best: nextBest });
    },

    resolveMiss: () => set({ game: resolveMiss(get().game) }),
    toSetup: () => set({ phase: "setup" }),

    loadSaved: () => {
      const saved = read<Partial<GameSettings>>(SETTINGS_KEY);
      const best = read<Partial<Record<Difficulty, BestScore>>>(BEST_KEY) ?? {};
      const settings: GameSettings = {
        difficulty:
          saved?.difficulty && saved.difficulty in DIFFICULTIES ? saved.difficulty : DEFAULT_SETTINGS.difficulty,
        players:
          Array.isArray(saved?.players) && saved.players.length >= 1
            ? saved.players.slice(0, 4).map(String)
            : DEFAULT_SETTINGS.players,
        showVerses: typeof saved?.showVerses === "boolean" ? saved.showVerses : DEFAULT_SETTINGS.showVerses,
      };
      set({ settings, best });
    },
  }));
}

export type KingdomMatchStore = ReturnType<typeof createGameStore>;
