"use client";

import { useRef, type ComponentProps } from "react";

import { qa } from "@/motion/dom";
import { gsap, useGSAP } from "@/motion/gsap";
import { MQ } from "@/motion/motion-env";
import { dur, ease, stagger } from "@/motion/tokens";

/** Panel grows in from a slightly smaller, tilted card; cards fan in; glyphs float gently. */
export function BookMotion({ children, ...props }: ComponentProps<"div">) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const mm = gsap.matchMedia();
      mm.add({ reduce: MQ.reduce, motion: MQ.motion }, (ctx) => {
        if (ctx.conditions?.reduce) return;
        gsap
          .timeline({ scrollTrigger: { trigger: root, start: "top 80%", once: true } })
          .from(root, { scale: 0.92, rotation: -1.5, duration: dur.cinematic, ease: ease.enter })
          .from(
            qa(root, "[data-book-card]"),
            { y: 120, rotation: 0, autoAlpha: 0, duration: dur.reveal, ease: ease.pop, stagger: stagger.items },
            0.25,
          );

        qa(root, "[data-book-float]").forEach((el, i) => {
          gsap.to(el, {
            y: -14,
            rotation: i % 2 ? 8 : -8,
            duration: 2.8 + i * 0.4,
            ease: ease.float,
            yoyo: true,
            repeat: -1,
          });
        });
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <div ref={ref} {...props}>
      {children}
    </div>
  );
}
