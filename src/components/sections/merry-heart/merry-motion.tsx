"use client";

import { useRef, type ComponentProps } from "react";

import { gsap, useGSAP } from "@/motion/gsap";
import { MQ, motionEnv } from "@/motion/motion-env";
import { dur, ease, stagger } from "@/motion/tokens";

import { q1, qa } from "@/motion/dom";

/**
 * Two scroll scenes, one timeline each:
 *   verse → pinned (≤ +90% scroll); words fill in from faint to ink one by one, the accent
 *           underline draws, the second clause and the pill sticker settle. Lite: same scrub, no pin.
 *   about → copy rises in once; the polaroid stack fans out from a pile as it scrolls into view.
 * Below the fold, so dim/hidden states are applied by JS only (no data-reveal / flash concerns).
 * Reduced motion: nothing is touched; the section is fully static.
 */
export function MerryMotion({ children, ...props }: ComponentProps<"section">) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const mm = gsap.matchMedia();

      mm.add({ reduce: MQ.reduce, motion: MQ.motion }, (ctx) => {
        if (ctx.conditions?.reduce) return;
        const { lite } = motionEnv();

        // ---------- verse ----------
        const verse = q1(root, "[data-merry-verse]");
        const words = qa(root, "[data-word]");
        const underline = q1<SVGPathElement>(root, "[data-merry-underline] path");
        const tail = q1(root, "[data-merry-tail]");
        const pill = q1(root, "[data-merry-pill]");
        const glyphs = qa(root, "[data-merry-glyph]");

        if (verse) {
          const tl = gsap.timeline({
            defaults: { ease: ease.linear },
            scrollTrigger: lite
              ? { trigger: verse, start: "top 70%", end: "bottom 60%", scrub: true }
              : { trigger: verse, start: "top top", end: "+=90%", pin: true, scrub: 0.6, anticipatePin: 1 },
          });

          tl.addLabel("words")
            .fromTo(
              words,
              { opacity: 0.12, yPercent: 18 },
              { opacity: 1, yPercent: 0, duration: 0.6, stagger: 0.35 },
              "words",
            )
            .addLabel("underline");
          if (underline) {
            tl.fromTo(
              underline,
              { drawSVG: "0%" },
              { drawSVG: "100%", duration: 1, ease: ease.enter },
              "underline-=0.3",
            );
          }
          if (tail) {
            tl.fromTo(tail, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.8, ease: ease.enter }, "underline");
          }
          if (pill) {
            tl.fromTo(
              pill,
              { autoAlpha: 0, scale: 0.4, rotation: -30 },
              { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.9, ease: ease.pop },
              "underline+=0.4",
            );
          }
          if (glyphs.length) {
            tl.fromTo(
              glyphs,
              { y: 40, rotation: -20 },
              { y: -40, rotation: 20, duration: tl.duration(), ease: ease.linear },
              0,
            );
          }
          // Hold the finished verse briefly before the pin releases.
          tl.to({}, { duration: 0.6 });
        }

        // ---------- about ----------
        const aboutItems = qa(root, "[data-merry-about-item]");
        if (aboutItems.length) {
          gsap.fromTo(
            aboutItems,
            { autoAlpha: 0, y: 32 },
            {
              autoAlpha: 1,
              y: 0,
              duration: dur.reveal,
              ease: ease.enter,
              stagger: stagger.items,
              scrollTrigger: { trigger: aboutItems[0], start: "top 85%", once: true },
            },
          );
        }

        const stack = q1(root, "[data-merry-stack]");
        const photos = qa(root, "[data-merry-photo-inner]");
        if (stack && photos.length) {
          // Start piled at the stack centre, straightened, then deal out to the layout tilts.
          const s = stack.getBoundingClientRect();
          const cx = s.left + s.width / 2;
          const cy = s.top + s.height / 2;
          gsap
            .timeline({
              defaults: { ease: ease.linear },
              scrollTrigger: { trigger: stack, start: "top 90%", end: "center 55%", scrub: lite ? true : 0.6 },
            })
            .fromTo(
              photos,
              {
                x: (_i: number, el: HTMLElement) => {
                  const r = el.getBoundingClientRect();
                  return cx - (r.left + r.width / 2);
                },
                y: (_i: number, el: HTMLElement) => {
                  const r = el.getBoundingClientRect();
                  return cy - (r.top + r.height / 2) + 60;
                },
                rotation: (i: number) => (i - 1) * 3,
                scale: 0.92,
              },
              { x: 0, y: 0, rotation: 0, scale: 1, stagger: 0.12 },
            );
        }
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
