"use client";

import { useRef, type ElementType, type ReactNode } from "react";

import { gsap, SplitText, useGSAP } from "@/motion/gsap";
import { MQ, motionEnv } from "@/motion/motion-env";
import { dur, ease, stagger } from "@/motion/tokens";

type Props = {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  /** Delay in seconds (e.g. to play after the preloader). */
  delay?: number;
  /** Reveal when scrolled into view instead of on mount. */
  onScroll?: boolean;
};

/**
 * Builds the `SplitReveal` signature move into `tl` (design-system §7): letters rise from random 3D
 * rotations and settle with a playful overshoot. Chars inside [data-accent] land last.
 * Returns the SplitText instance; revert it on cleanup.
 */
export function addSplitReveal(tl: gsap.core.Timeline, el: HTMLElement, position?: gsap.Position) {
  const split = SplitText.create(el, { type: "words,chars" });
  const accentChars = split.chars.filter((ch) => ch.closest("[data-accent]"));
  const plainChars = split.chars.filter((ch) => !accentChars.includes(ch));

  tl.set(el, { autoAlpha: 1, perspective: 800 }, position)
    .from(
      plainChars,
      {
        yPercent: 110,
        rotateX: () => gsap.utils.random(-90, 90),
        rotateY: () => gsap.utils.random(-40, 40),
        z: () => gsap.utils.random(-200, 120),
        autoAlpha: 0,
        duration: dur.reveal,
        ease: ease.pop,
        stagger: stagger.chars,
      },
      "<",
    )
    .from(
      accentChars,
      {
        yPercent: 120,
        scale: 0.6,
        rotate: () => gsap.utils.random(-25, 25),
        autoAlpha: 0,
        duration: dur.reveal,
        ease: ease.pop,
        stagger: stagger.chars,
      },
      "-=0.35",
    );
  return split;
}

/**
 * Standalone SplitReveal. Content is fully visible without JS; it is hidden only while
 * `html.js-motion` is set (see motion/boot-script.ts).
 */
export function SplitReveal({ as: Tag = "h1", children, className, delay = 0, onScroll = false }: Props) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(MQ, (ctx) => {
        if (ctx.conditions?.reduce || !motionEnv().intro) {
          gsap.set(el, { autoAlpha: 1 });
          return;
        }
        const tl = gsap.timeline({
          delay,
          scrollTrigger: onScroll ? { trigger: el, start: "top 85%", once: true } : undefined,
        });
        const split = addSplitReveal(tl, el);
        return () => split.revert();
      });
      return () => mm.revert();
    },
    { scope: ref, dependencies: [delay, onScroll] },
  );

  return (
    <Tag ref={ref} data-reveal className={className}>
      {children}
    </Tag>
  );
}
