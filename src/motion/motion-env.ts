"use client";

import { detectLiteMode } from "./use-lite-mode";

/**
 * Read inside effects / useGSAP only (never during render).
 * `intro` is true when hide-then-reveal states are active, so an entrance animation should play.
 * If false (reduced motion, or the boot failsafe fired), show everything in its final state.
 */
export function motionEnv() {
  const root = document.documentElement;
  return {
    intro: root.classList.contains("js-motion"),
    lite: detectLiteMode(),
  };
}

/** gsap.matchMedia() conditions shared by section timelines. */
export const MQ = {
  // NOTE: gsap.matchMedia() only runs a callback when at least one condition matches, so always
  // pass both `reduce` and `motion` alongside optional ones like `finePointer`.
  reduce: "(prefers-reduced-motion: reduce)",
  motion: "(prefers-reduced-motion: no-preference)",
  finePointer: "(hover: hover) and (pointer: fine)",
} as const;
