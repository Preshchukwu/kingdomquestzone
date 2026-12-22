"use client";

import { createStore } from "zustand/vanilla";

import { createBoard, flip, initialState, resolveMiss, type MatchState } from "./engine";

export type MatchStore = MatchState & {
  flip: (index: number) => void;
  resolveMiss: () => void;
  /** Shuffle and restart. Call from effects/handlers only (never during render: uses Math.random). */
  reset: () => void;
};

/** One store per board instance (create with useState(() => createMatchStore(ids))). */
export function createMatchStore(pairIds: readonly string[]) {
  return createStore<MatchStore>()((set, get) => ({
    // Unshuffled first render so server and client markup match; shuffled on mount via reset().
    ...initialState(createBoard(pairIds)),
    flip: (index) => set(flip(get(), index, Date.now())),
    resolveMiss: () => set(resolveMiss(get())),
    reset: () => set(initialState(createBoard(pairIds, Math.random))),
  }));
}
