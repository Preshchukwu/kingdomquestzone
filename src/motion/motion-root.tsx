"use client";

import Lenis from "lenis";
import { useEffect } from "react";

import { gsap, ScrollTrigger } from "./gsap";
import { MQ } from "./motion-env";
import { detectLiteMode } from "./use-lite-mode";

declare global {
  interface Window {
    __kqMotion?: boolean;
  }
}

/**
 * Mounted once in the root layout.
 * - `js-motion` is added before paint by MOTION_BOOT_SCRIPT; here we signal readiness (cancelling the
 *   failsafe) and drop the class if the user switches to reduced motion.
 * - Marks <html> with `lite` on low-power devices.
 * - Runs Lenis smooth scroll driven by the GSAP ticker (skipped in lite mode / reduced motion).
 *
 * Reads media queries directly instead of useReducedMotion()/useLiteMode(): those return their
 * SSR snapshot (`true`) during the hydration pass, which would strip `js-motion` before intros run.
 */
export function MotionRoot() {
  useEffect(() => {
    window.__kqMotion = true;
    const root = document.documentElement;
    const lite = detectLiteMode();
    root.classList.toggle("lite", lite);

    let lenis: Lenis | undefined;
    const tick = (time: number) => lenis?.raf(time * 1000);
    const stopLenis = () => {
      gsap.ticker.remove(tick);
      lenis?.destroy();
      lenis = undefined;
    };
    const startLenis = () => {
      if (lenis || lite) return;
      lenis = new Lenis({ autoRaf: false, lerp: 0.1, wheelMultiplier: 1 });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    };

    const mql = window.matchMedia(MQ.reduce);
    const apply = () => {
      if (mql.matches) {
        root.classList.remove("js-motion");
        stopLenis();
      } else {
        startLenis();
      }
    };
    apply();
    mql.addEventListener("change", apply);

    return () => {
      mql.removeEventListener("change", apply);
      stopLenis();
    };
  }, []);

  return null;
}
