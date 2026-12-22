"use client";

import { useRef, type ComponentProps } from "react";

import { q1, qa } from "@/motion/dom";
import { gsap, ScrollTrigger, useGSAP } from "@/motion/gsap";
import { MQ, motionEnv } from "@/motion/motion-env";
import { ease } from "@/motion/tokens";

/**
 * Pinned horizontal scroll (design-system §9.4):
 *   track → slides left as you scroll (one linear tween = the containerAnimation)
 *   cards → each tilts across the viewport and flips back→face around the centre
 *   finale → the last card steps forward while the row dims, handing over to Play
 * All positions are functions, so resize/refresh recomputes them. Lite / reduced: native swipe row.
 */
export function CardsMotion({ children, ...props }: ComponentProps<"section">) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const mm = gsap.matchMedia();

      mm.add({ reduce: MQ.reduce, motion: MQ.motion }, (ctx) => {
        if (ctx.conditions?.reduce || motionEnv().lite) return;

        const pin = q1(root, "[data-cards-pin]");
        const viewport = q1(root, "[data-cards-viewport]");
        const track = q1(root, "[data-cards-track]");
        const items = qa(root, "[data-cards-item]");
        if (!pin || !viewport || !track || items.length === 0) return;

        // Pinned mode: the row is driven by scroll, not swipes. Cards start face-down.
        viewport.classList.remove("overflow-x-auto", "snap-x", "snap-mandatory");
        viewport.classList.add("overflow-visible");
        gsap.set(pin, { minHeight: "100svh" });
        root.classList.add("cards-pinned");
        const flips = qa(root, "[data-cards-flip]");
        flips.forEach((f) => (f.dataset.up = "false"));
        const inners = qa(root, "[data-cards-inner]");
        const tilts = qa(root, "[data-cards-tilt]");
        gsap.set(inners, { rotationY: 0 });
        gsap.set(tilts, { transformPerspective: 1000 });

        // Size cards to the screen height so the whole card + its caption is visible while pinned
        // (wide-but-short laptop windows would otherwise crop the bottom), then pad the track so the
        // first and last cards can sit dead-centre: every card flips mid-screen.
        const header = q1(root, "header");
        const fit = () => {
          const px = (el: Element, prop: "paddingTop" | "paddingBottom" | "marginTop") =>
            parseFloat(getComputedStyle(el)[prop]) || 0;
          // Tallest caption (they wrap more as cards narrow, so measure, resize, measure again).
          const captionH = () =>
            Math.max(...items.map((it) => (it.lastElementChild as HTMLElement | null)?.offsetHeight ?? 0));
          const above = (header?.offsetHeight ?? 0) + px(pin, "paddingTop") + px(viewport, "marginTop");
          const chrome = px(track, "paddingBottom") + px(pin, "paddingBottom") + 16;
          let width = 0;
          for (let pass = 0; pass < 2; pass++) {
            const cardH = window.innerHeight - above - captionH() - chrome;
            // 5:7 card. Never below a readable 9.5rem, never above 20rem.
            width = gsap.utils.clamp(152, 320, (cardH * 5) / 7);
            gsap.set(items, { width });
          }
          const pad = Math.max(20, window.innerWidth / 2 - width / 2);
          gsap.set(track, { paddingLeft: pad, paddingRight: pad });
        };
        // Tighter vertical padding while pinned: the section is exactly one screen tall.
        gsap.set(pin, { paddingTop: "clamp(5.5rem, 12svh, 7rem)", paddingBottom: "clamp(1rem, 4svh, 2.5rem)" });
        gsap.set(viewport, { marginTop: "clamp(1.25rem, 4svh, 3.5rem)" });
        fit();
        ScrollTrigger.addEventListener("refreshInit", fit);

        const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
        const zoomLen = () => window.innerHeight * 0.45;

        ScrollTrigger.create({
          trigger: root,
          start: "top top",
          end: () => `+=${distance() + zoomLen()}`,
          pin,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        });

        const trackTween = gsap.to(track, {
          x: () => -distance(),
          ease: ease.linear,
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: () => `+=${distance()}`,
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        });

        items.forEach((item, i) => {
          gsap.fromTo(
            tilts[i]!,
            { rotationY: 28, rotationZ: -3 },
            {
              rotationY: -28,
              rotationZ: 3,
              ease: ease.linear,
              scrollTrigger: {
                containerAnimation: trackTween,
                trigger: item,
                start: "left right",
                end: "right left",
                scrub: true,
              },
            },
          );
          gsap.fromTo(
            inners[i]!,
            { rotationY: 0 },
            {
              rotationY: 180,
              ease: ease.flip,
              scrollTrigger: {
                containerAnimation: trackTween,
                trigger: item,
                start: "center 78%",
                end: "center 48%",
                scrub: true,
              },
            },
          );
        });

        // Finale: the last card steps forward while the row dims, then the pin releases into Play.
        const last = items[items.length - 1]!;
        gsap
          .timeline({
            scrollTrigger: {
              trigger: root,
              start: () => `top top-=${distance()}`,
              end: () => `+=${zoomLen()}`,
              scrub: 0.6,
              invalidateOnRefresh: true,
            },
          })
          .to(last, { scale: 1.14, yPercent: -3, duration: 1, ease: ease.camera }, 0)
          .to(items.slice(0, -1), { autoAlpha: 0.25, duration: 0.6, ease: ease.linear }, 0);

        return () => {
          ScrollTrigger.removeEventListener("refreshInit", fit);
          root.classList.remove("cards-pinned");
          flips.forEach((f) => (f.dataset.up = "true"));
          viewport.classList.add("overflow-x-auto", "snap-x", "snap-mandatory");
          viewport.classList.remove("overflow-visible");
        };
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
