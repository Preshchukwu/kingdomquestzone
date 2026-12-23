"use client";

import { useEffect } from "react";
import { useStore } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { createStore } from "zustand/vanilla";

import { findProduct } from "@/content/products";

/**
 * Client cart (architecture §3): slugs + quantities only. Prices are display-only here; the server
 * re-prices every line at checkout. Digital items are always quantity 1.
 */
export type CartLine = { slug: string; qty: number };

type CartState = {
  lines: CartLine[];
  hydrated: boolean;
  add: (slug: string, qty?: number) => void;
  setQty: (slug: string, qty: number) => void;
  remove: (slug: string) => void;
  clear: () => void;
};

const MAX_QTY = 20;

/** Server / tests: nothing to persist to. */
const noStorage = { getItem: () => null, setItem: () => undefined, removeItem: () => undefined };

function clampQty(slug: string, qty: number): number {
  const kind = findProduct(slug)?.kind;
  if (kind === "digital") return 1;
  return Math.min(MAX_QTY, Math.max(1, Math.round(qty)));
}

export const cartStore = createStore<CartState>()(
  persist(
    (set, get) => ({
      lines: [],
      hydrated: false,
      add: (slug, qty = 1) => {
        if (!findProduct(slug)) return;
        const existing = get().lines.find((l) => l.slug === slug);
        set({
          lines: existing
            ? get().lines.map((l) => (l.slug === slug ? { ...l, qty: clampQty(slug, l.qty + qty) } : l))
            : [...get().lines, { slug, qty: clampQty(slug, qty) }],
        });
      },
      setQty: (slug, qty) =>
        set({ lines: get().lines.map((l) => (l.slug === slug ? { ...l, qty: clampQty(slug, qty) } : l)) }),
      remove: (slug) => set({ lines: get().lines.filter((l) => l.slug !== slug) }),
      clear: () => set({ lines: [] }),
    }),
    {
      name: "kq:cart:v1",
      storage: createJSONStorage(() => (typeof window === "undefined" ? noStorage : window.localStorage)),
      partialize: (s) => ({ lines: s.lines }),
      // Rehydrate after mount (useCart) so the server HTML and first client render match.
      skipHydration: true,
      onRehydrateStorage: () => () => cartStore.setState({ hydrated: true }),
    },
  ),
);

/** Cart state for components. `hydrated` is false until the saved cart has been read. */
export function useCart<T>(selector: (s: CartState) => T): T {
  useEffect(() => {
    if (!cartStore.getState().hydrated) void cartStore.persist.rehydrate();
  }, []);
  return useStore(cartStore, selector);
}

export function cartCount(lines: readonly CartLine[]): number {
  return lines.reduce((n, l) => n + l.qty, 0);
}
