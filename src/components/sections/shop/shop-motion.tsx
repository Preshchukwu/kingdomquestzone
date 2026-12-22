"use client";

import { useRef, type ComponentProps } from "react";

import { q1, qa } from "@/motion/dom";
import { gsap, useGSAP } from "@/motion/gsap";
import { MQ } from "@/motion/motion-env";
import { dur, ease } from "@/motion/tokens";

/** CardDeal (design-system §7): products start stacked at the grid centre and deal into place, once. */
export function ShopMotion({ children, ...props }: ComponentProps<"section">) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const mm = gsap.matchMedia();
      mm.add({ reduce: MQ.reduce, motion: MQ.motion }, (ctx) => {
        if (ctx.conditions?.reduce) return;
        const grid = q1(root, "[data-shop-grid]");
        const items = qa(root, "[data-shop-item]");
        if (!grid || items.length === 0) return;

        const from = () => {
          const g = grid.getBoundingClientRect();
          return items.map((el, i) => {
            const r = el.getBoundingClientRect();
            return {
              x: g.left + g.width / 2 - (r.left + r.width / 2) + i * 4,
              y: g.top + g.height / 2 - (r.top + r.height / 2) + i * 4,
            };
          });
        };

        const offsets = from();
        gsap.set(items, {
          x: (i) => offsets[i]!.x,
          y: (i) => offsets[i]!.y,
          rotation: (i) => (i - 1.5) * 4,
          scale: 0.85,
        });
        gsap.to(items, {
          x: 0,
          y: 0,
          rotation: 0,
          scale: 1,
          duration: dur.cinematic,
          ease: ease.pop,
          stagger: 0.12,
          scrollTrigger: {
            trigger: grid,
            start: "top 75%",
            once: true,
          },
        });
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <section ref={ref} {...props}>
      {children}
    </section>
  );
}
