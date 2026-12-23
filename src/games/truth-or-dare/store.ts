"use client";

import { createStore } from "zustand/vanilla";

import { TOD_DECK, TOD_MAX_PLAYERS } from "@/content/truth-or-dare-deck";
import {
  chooseGrace,
  draw,
  finishTurn,
  giveJudgement,
  initialState,
  revealAnswer,
  shuffle,
  type TodState,
} from "./engine";

export type DisplayMode = "phone" | "tv";
export type TodSettings = { players: string[]; display: DisplayMode };

type TodStore = {
  started: boolean;
  settings: TodSettings;
  game: TodState;
  setSettings: (patch: Partial<TodSettings>) => void;
  /** Shuffle and deal. Handlers/effects only (Math.random). */
  start: () => void;
  draw: () => void;
  chooseGrace: (index: number) => void;
  giveJudgement: (player: number) => void;
  revealAnswer: () => void;
  finishTurn: () => void;
  toSetup: () => void;
  loadSaved: () => void;
};

const KEY = "kq:tod:settings:v1";
export const DEFAULT_TOD_SETTINGS: TodSettings = { players: ["", "", ""], display: "phone" };

/** Trim names, drop blanks. No names at all = play without names (one shared phone, no turn tracking). */
export function cleanNames(names: readonly string[]): string[] {
  return names
    .map((n) => n.trim().slice(0, 20))
    .filter(Boolean)
    .slice(0, TOD_MAX_PLAYERS);
}

export function createTodStore() {
  return createStore<TodStore>()((set, get) => {
    const apply = (fn: (s: TodState) => TodState) => set({ game: fn(get().game) });
    return {
      started: false,
      settings: DEFAULT_TOD_SETTINGS,
      game: initialState([]),
      setSettings: (patch) => {
        const settings = { ...get().settings, ...patch };
        set({ settings });
        try {
          window.localStorage.setItem(KEY, JSON.stringify(settings));
        } catch {
          // storage blocked
        }
      },
      start: () => set({ started: true, game: initialState(shuffle(TOD_DECK), cleanNames(get().settings.players)) }),
      draw: () => apply(draw),
      chooseGrace: (i) => apply((s) => chooseGrace(s, i)),
      giveJudgement: (p) => apply((s) => giveJudgement(s, p)),
      revealAnswer: () => apply(revealAnswer),
      finishTurn: () => apply(finishTurn),
      toSetup: () => set({ started: false }),
      loadSaved: () => {
        try {
          const saved = JSON.parse(window.localStorage.getItem(KEY) ?? "null") as Partial<TodSettings> | null;
          if (!saved) return;
          set({
            settings: {
              players: Array.isArray(saved.players)
                ? saved.players.slice(0, TOD_MAX_PLAYERS).map(String)
                : DEFAULT_TOD_SETTINGS.players,
              display: saved.display === "tv" ? "tv" : "phone",
            },
          });
        } catch {
          // ignore bad saved data
        }
      },
    };
  });
}
