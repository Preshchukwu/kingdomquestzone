"use client";

import { useRef, type ReactNode } from "react";

import { gsap, useGSAP } from "@/motion/gsap";

type Props = {
  children: ReactNode;
  /** Fraction of the pointer offset the element follows. */
  strength?: number;
  /** Pull radius beyond the element's edges, in px. */
  radius?: number;
  className?: string;
};

/**
 * `Magnetic` signature move: the child drifts toward the cursor within `radius` px and springs back.
 * Desktop fine pointers with motion allowed only; otherwise a plain wrapper.
 */
export function Magnetic({ children, strength = 0.3, radius = 80, className }: Props) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
        const box = outer.current;
        const el = inner.current;
        if (!box || !el) return;
        const xTo = gsap.quickTo(el, "x", { duration: 0.6, ease: "power3.out" });
        const yTo = gsap.quickTo(el, "y", { duration: 0.6, ease: "power3.out" });

        const onMove = (e: PointerEvent) => {
          // Measure the untransformed wrapper so the pull doesn't feed back into itself.
          const r = box.getBoundingClientRect();
          const dx = e.clientX - (r.left + r.width / 2);
          const dy = e.clientY - (r.top + r.height / 2);
          const near = Math.abs(dx) < r.width / 2 + radius && Math.abs(dy) < r.height / 2 + radius;
          xTo(near ? dx * strength : 0);
          yTo(near ? dy * strength : 0);
        };
        window.addEventListener("pointermove", onMove, { passive: true });
        return () => window.removeEventListener("pointermove", onMove);
      });
      return () => mm.revert();
    },
    { dependencies: [strength, radius] },
  );

  return (
    <div ref={outer} className={className ?? "inline-block"}>
      <div ref={inner} className="will-change-transform">
        {children}
      </div>
    </div>
  );
}
