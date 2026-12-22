"use client";

import { useRef, type ComponentProps } from "react";

import { q1, qa } from "@/motion/dom";
import { gsap, ScrollTrigger, useGSAP } from "@/motion/gsap";
import { MQ } from "@/motion/motion-env";
import { dur, ease } from "@/motion/tokens";

/** Smooth vertical S-curve through points (control points alternate sideways for a winding road). */
function roadPath(points: { x: number; y: number }[], sway: number): string {
  if (points.length === 0) return "";
  let d = `M ${points[0]!.x} ${points[0]!.y}`;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]!;
    const b = points[i]!;
    const dy = b.y - a.y;
    // Straight lead-in and lead-out; wind only between stops.
    const side = i === 1 || i === points.length - 1 ? 0 : i % 2 === 0 ? 1 : -1;
    d += ` C ${a.x + sway * side} ${a.y + dy * 0.55}, ${b.x - sway * side} ${b.y - dy * 0.55}, ${b.x} ${b.y}`;
  }
  return d;
}

/**
 * Flow timeline: the road draws and the shield walks it as the stops scroll past (scrubbed);
 * each stop card rises in and its marker lights up when reached; the sun sinks.
 * The path is recomputed on every ScrollTrigger refresh (resize, font load).
 * Reduced motion: road fully drawn, no token, cards static.
 */
export function FlowMotion({ children, ...props }: ComponentProps<"section">) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const wrap = q1(root, "[data-flow-road-wrap]");
      const svg = q1<SVGSVGElement>(root, "[data-flow-svg]");
      const road = q1<SVGPathElement>(root, "[data-flow-road]");
      const base = q1<SVGPathElement>(root, "[data-flow-road-base]");
      const fallback = q1(root, "[data-flow-fallback]");
      const token = q1(root, "[data-flow-token]");
      if (!wrap || !svg || !road || !base) return;

      const buildPath = () => {
        const w = wrap.getBoundingClientRect();
        const pts = qa(root, "[data-flow-anchor]").map((a) => {
          const r = a.getBoundingClientRect();
          return { x: r.left + r.width / 2 - w.left, y: r.top + r.height / 2 - w.top };
        });
        if (pts.length === 0) return;
        const first = pts[0]!;
        const last = pts[pts.length - 1]!;
        const all = [{ x: first.x, y: Math.max(0, first.y - 80) }, ...pts, { x: last.x, y: last.y + 120 }];
        const sway = Math.min(90, w.width * 0.12);
        const d = roadPath(all, sway);
        svg.setAttribute("viewBox", `0 0 ${w.width} ${w.height}`);
        road.setAttribute("d", d);
        base.setAttribute("d", d);
      };
      buildPath();
      if (fallback) fallback.style.display = "none";
      ScrollTrigger.addEventListener("refreshInit", buildPath);

      const mm = gsap.matchMedia();
      mm.add({ reduce: MQ.reduce, motion: MQ.motion }, (ctx) => {
        if (ctx.conditions?.reduce) return;

        const tl = gsap.timeline({
          defaults: { ease: ease.linear },
          scrollTrigger: {
            trigger: wrap,
            start: "top 65%",
            end: "bottom 55%",
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        });
        tl.fromTo(road, { drawSVG: "0%" }, { drawSVG: "100%", duration: 1 }, 0);
        if (token) {
          gsap.set(token, { display: "block" });
          tl.to(
            token,
            {
              duration: 1,
              motionPath: { path: road, align: road, alignOrigin: [0.5, 0.6], autoRotate: false },
            },
            0,
          );
        }

        qa(root, "[data-flow-stop]").forEach((stop, i) => {
          const card = q1(stop, "[data-flow-card]");
          if (card) {
            gsap.from(card, {
              x: i % 2 === 0 ? -40 : 40,
              y: 30,
              autoAlpha: 0,
              duration: dur.reveal,
              ease: ease.enter,
              scrollTrigger: { trigger: stop, start: "top 85%", once: true },
            });
          }
          ScrollTrigger.create({
            trigger: stop,
            start: "top 60%",
            toggleClass: { targets: stop, className: "is-reached" },
          });
        });

        const sun = q1(root, "[data-flow-sun]");
        if (sun) {
          gsap.to(sun, {
            yPercent: 380,
            ease: ease.linear,
            scrollTrigger: { trigger: root, start: "top bottom", end: "60% top", scrub: true },
          });
        }
      });

      return () => {
        ScrollTrigger.removeEventListener("refreshInit", buildPath);
        mm.revert();
      };
    },
    { scope: ref },
  );

  return (
    <section ref={ref} {...props}>
      {children}
    </section>
  );
}
