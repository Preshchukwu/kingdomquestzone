"use client";

import { gsap } from "@/motion/gsap";
import { detectLiteMode } from "@/motion/use-lite-mode";

const COLORS = ["#00a3ff", "#f0643f", "#f5c518", "#7fe0c0", "#04314a", "#ffffff"] as const;
const STAR =
  '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c.6 5.6 3.4 9.4 12 12-8.6 2.6-11.4 6.4-12 12-.6-5.6-3.4-9.4-12-12C8.6 9.4 11.4 5.6 12 0Z"/></svg>';

/**
 * `Confetti` signature move (design-system §7): mini cards and stars burst from `origin`.
 * Decorative, cleaned up after ~2.5s. Skipped entirely under reduced motion.
 */
export function burstConfetti(origin: Element) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const count = detectLiteMode() ? 18 : 48;
  const r = origin.getBoundingClientRect();
  const layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  layer.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:70;overflow:hidden";
  document.body.appendChild(layer);

  for (let i = 0; i < count; i++) {
    const el = document.createElement("div");
    const color = COLORS[i % COLORS.length]!;
    const isStar = i % 3 === 0;
    el.style.cssText = `position:absolute;left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;color:${color};${
      isStar
        ? "width:14px;height:14px"
        : `width:10px;height:14px;border-radius:2px;background:${color};box-shadow:0 0 0 1px rgb(4 49 74/.25)`
    }`;
    if (isStar) el.innerHTML = STAR;
    layer.appendChild(el);

    const angle = gsap.utils.random(-Math.PI, 0);
    const power = gsap.utils.random(180, 420);
    gsap
      .timeline({ onComplete: () => el.remove() })
      .to(el, {
        x: Math.cos(angle) * power,
        y: Math.sin(angle) * power,
        rotation: gsap.utils.random(-360, 360),
        duration: 0.7,
        ease: "power3.out",
      })
      .to(el, { y: `+=${gsap.utils.random(260, 480)}`, opacity: 0, duration: 1.4, ease: "power1.in" });
  }
  gsap.delayedCall(2.4, () => layer.remove());
}
