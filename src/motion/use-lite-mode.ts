"use client";

import { useSyncExternalStore } from "react";

type NavigatorWithHints = Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
};

let cached: boolean | undefined;

function hasWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * Lite mode = no WebGL, native scroll, ~90% fewer particles, no custom cursor.
 * See architecture.md §7. Computed once per page load.
 */
export function detectLiteMode(): boolean {
  if (cached !== undefined) return cached;
  const nav = navigator as NavigatorWithHints;
  const params = new URLSearchParams(window.location.search);
  if (params.has("lite")) return (cached = params.get("lite") !== "0");

  cached =
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    nav.connection?.saveData === true ||
    (nav.deviceMemory !== undefined && nav.deviceMemory <= 4) ||
    (nav.hardwareConcurrency !== undefined && nav.hardwareConcurrency <= 4) ||
    !hasWebGL();
  return cached;
}

const noop = () => () => {};

/** True on low-power devices / save-data / reduced motion. SSR assumes lite (safe default). */
export function useLiteMode(): boolean {
  return useSyncExternalStore(noop, detectLiteMode, () => true);
}
