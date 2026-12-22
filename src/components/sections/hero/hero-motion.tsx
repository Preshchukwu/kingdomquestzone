"use client";

import { useRef, type ComponentProps } from "react";

import { addSplitReveal } from "@/components/motion/split-reveal";
import { gsap, ScrollTrigger, useGSAP } from "@/motion/gsap";
import { MQ, motionEnv } from "@/motion/motion-env";
import { dur, ease, stagger } from "@/motion/tokens";

import { q1, qa } from "@/motion/dom";

/**
 * The hero's single timeline (design-system §9.1):
 *   drop  → night-sky curtain lifts, the scene settles from a zoomed "camera" position
 *   title → SplitReveal headline, then copy + CTAs
 *   deal  → cards pop up as a deck and deal out to the fan (CardDeal), sticker wobbles in
 *   idle  → cards bob, flyers rise on curved paths (paused off-screen)
 * Plus cursor parallax/tilt (fine pointers) and a scrubbed scroll-out parallax.
 * Reduced motion: everything is shown in place, nothing moves.
 */
export function HeroMotion({ children, ...props }: ComponentProps<"section">) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const mm = gsap.matchMedia();

      // Every condition set must include one that always matches (reduce | motion), or the
      // callback never runs (e.g. touch phones, where `fine` is false).
      mm.add({ reduce: MQ.reduce, motion: MQ.motion, fine: MQ.finePointer }, (ctx) => {
        const { reduce, fine } = (ctx.conditions ?? {}) as { reduce?: boolean; fine?: boolean };
        const reveal = qa(root, "[data-reveal]");
        const sky = q1(root, "[data-hero-sky]");

        if (reduce) {
          gsap.set(reveal, { autoAlpha: 1 });
          if (sky) gsap.set(sky, { display: "none" });
          return;
        }

        const { intro, lite } = motionEnv();
        const cleanups: (() => void)[] = [];
        const cards = qa(root, "[data-hero-deal]");
        const flyers = qa(root, "[data-hero-flyer]").filter((el) => el.offsetParent !== null);

        // ---------- idle loops (bob + flyers), paused while the hero is off-screen ----------
        const idle: gsap.core.Animation[] = [];
        const startIdle = () =>
          ctx.add(() => {
            cards.forEach((card, i) => {
              idle.push(
                gsap.to(card, {
                  y: gsap.utils.random(-14, -8),
                  rotation: gsap.utils.random(-2.5, 2.5),
                  duration: gsap.utils.random(2.6, 3.8),
                  ease: ease.float,
                  yoyo: true,
                  repeat: -1,
                  delay: i * 0.15,
                }),
              );
            });
            flyers.forEach((flyer, i) => {
              const side = i % 2 === 0 ? 1 : -1;
              idle.push(
                gsap
                  .timeline({ repeat: -1, repeatDelay: gsap.utils.random(1.5, 3.5), delay: 0.4 + i * 1.3 })
                  .fromTo(
                    flyer,
                    { autoAlpha: 0, x: 0, y: 0, scale: 0.6 },
                    { autoAlpha: 1, scale: 1, duration: dur.ui, ease: ease.pop },
                  )
                  .to(
                    flyer,
                    {
                      motionPath: {
                        path: [
                          { x: 28 * side, y: -70 },
                          { x: -18 * side, y: -150 },
                          { x: 24 * side, y: -230 },
                        ],
                        curviness: 1.4,
                      },
                      duration: 4.2,
                      ease: ease.linear,
                    },
                    0,
                  )
                  .to(flyer, { autoAlpha: 0, duration: dur.ui, ease: ease.exit }, 3.7),
              );
            });
            ScrollTrigger.create({
              trigger: root,
              start: "top bottom",
              end: "bottom top",
              onToggle: (self) => idle.forEach((a) => (self.isActive ? a.resume() : a.pause())),
            });
          });

        // ---------- intro ----------
        if (intro) {
          const tl = gsap.timeline({ defaults: { ease: ease.enter } });
          const camera = q1(root, "[data-hero-camera]");
          const stars = q1(root, "[data-hero-stars]");
          const headline = q1(root, "[data-hero-headline]");
          const copy = qa(root, "[data-hero-copy]");
          const sticker = q1(root, "[data-hero-sticker]");
          const stage = q1(root, "[data-hero-stage]");

          // Measure deal geometry BEFORE any transform is applied.
          const s = stage?.getBoundingClientRect();
          const deck = s ? { x: s.left + s.width / 2, y: s.top + s.height * 0.92 } : { x: 0, y: 0 };
          const from = cards.map((card, i) => {
            const outer = card.closest<HTMLElement>("[data-hero-card]");
            const r = (outer ?? card).getBoundingClientRect();
            const rotDeg = Number(outer?.dataset.rot ?? 0);
            const a = (-rotDeg * Math.PI) / 180;
            const dx = deck.x - (r.left + r.width / 2);
            const dy = deck.y - (r.top + r.height / 2);
            return {
              // Card layers live inside a rotated parent: express the screen offset in its local frame.
              x: dx * Math.cos(a) - dy * Math.sin(a),
              y: dx * Math.sin(a) + dy * Math.cos(a),
              // Upright in the deck (cancel the parent tilt), with 1–2 extra turns to unwind while dealing.
              rotation: -rotDeg - 360 * (1 + (i % 2)) + (i - 2) * 3,
            };
          });

          // Lite mode (low-power phones) skips the sky drop so the headline paints ~1s sooner.
          const drop = !lite;
          tl.addLabel("drop");
          if (sky && !drop) tl.set(sky, { display: "none" }, "drop");
          if (sky && drop) {
            tl.to(sky, { yPercent: -100, duration: dur.cinematic, ease: ease.camera }, "drop").set(sky, {
              display: "none",
            });
          }
          if (stars && drop) tl.to(stars, { yPercent: -45, duration: dur.cinematic, ease: ease.camera }, "drop");
          if (camera && drop) tl.from(camera, { scale: 1.14, yPercent: -6, duration: dur.cinematic + 0.4 }, "drop");

          tl.addLabel("title", drop ? "drop+=0.75" : "drop");
          if (headline) {
            const split = addSplitReveal(tl, headline, "title");
            cleanups.push(() => split.revert());
          }
          tl.fromTo(
            copy,
            { autoAlpha: 0, y: 24 },
            { autoAlpha: 1, y: 0, duration: dur.reveal, stagger: stagger.items },
            "title+=0.45",
          );

          // CardDeal: the deck pops up, then cards arc out (y overshoots), unspinning as they land.
          tl.addLabel("deal", drop ? "drop+=0.55" : "drop+=0.1")
            .fromTo(
              cards,
              {
                autoAlpha: 1,
                scale: 0,
                x: (i) => from[i]!.x,
                y: (i) => from[i]!.y,
                rotation: (i) => from[i]!.rotation,
              },
              { scale: 0.5, duration: dur.ui, ease: ease.pop, stagger: 0.04 },
              "deal",
            )
            .to(cards, { x: 0, duration: 1, stagger: 0.13 }, "deal+=0.5")
            .to(cards, { y: 0, duration: 1, ease: ease.pop, stagger: 0.13 }, "deal+=0.5")
            .to(cards, { rotation: 0, duration: 1, stagger: 0.13 }, "deal+=0.5")
            .to(cards, { scale: 1, duration: 1, ease: ease.pop, stagger: 0.13 }, "deal+=0.5");

          if (sticker) {
            tl.fromTo(
              sticker,
              { autoAlpha: 0, scale: 0, rotation: -80 },
              { autoAlpha: 1, scale: 1, rotation: 0, duration: dur.cinematic, ease: ease.spring },
              "deal+=1.45",
            );
          }
          tl.addLabel("idle").add(startIdle, "idle");
        } else {
          gsap.set(reveal, { autoAlpha: 1 });
          if (sky) gsap.set(sky, { display: "none" });
          startIdle();
        }

        // ---------- cursor parallax + tilt (desktop fine pointers) ----------
        if (fine) {
          const layers = qa(root, "[data-hero-pointer]").map((el) => {
            gsap.set(el, { transformPerspective: 900 });
            const opts = { duration: 0.9, ease: ease.enter };
            return {
              d: Number(el.dataset.depth ?? 1),
              x: gsap.quickTo(el, "x", opts),
              y: gsap.quickTo(el, "y", opts),
              ry: gsap.quickTo(el, "rotationY", opts),
              rx: gsap.quickTo(el, "rotationX", opts),
            };
          });
          const move = (nx: number, ny: number) =>
            layers.forEach((l) => {
              l.x(nx * 26 * l.d);
              l.y(ny * 18 * l.d);
              l.ry(nx * 12 * l.d);
              l.rx(-ny * 9 * l.d);
            });
          const onMove = (e: PointerEvent) => move((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
          const onLeave = () => move(0, 0);
          root.addEventListener("pointermove", onMove, { passive: true });
          root.addEventListener("pointerleave", onLeave);
          cleanups.push(() => {
            root.removeEventListener("pointermove", onMove);
            root.removeEventListener("pointerleave", onLeave);
          });
        }

        // ---------- scroll-out parallax (cheap; kept in lite mode) ----------
        gsap
          .timeline({ scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: lite ? true : 0.6 } })
          .to(
            qa(root, "[data-hero-scroll]"),
            { yPercent: (_i: number, el: HTMLElement) => -Number(el.dataset.depth ?? 1) * 45, ease: ease.linear },
            0,
          )
          .to(qa(root, "[data-hero-copy-wrap]"), { y: 90, ease: ease.linear }, 0);

        return () => cleanups.forEach((fn) => fn());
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
