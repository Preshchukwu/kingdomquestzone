"use client";

import { useRef } from "react";

import { gsap, useGSAP } from "@/motion/gsap";
import { MQ } from "@/motion/motion-env";
import { ease } from "@/motion/tokens";

/** Anton number with a count-up on scroll + Fredoka label (design-system §5). ONLY real numbers. */
export function StatTile({ value, suffix = "", label }: { value: number; suffix?: string; label: string }) {
  const num = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    const el = num.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add({ reduce: MQ.reduce, motion: MQ.motion }, (ctx) => {
      if (ctx.conditions?.reduce) return;
      const counter = { v: 0 };
      gsap.to(counter, {
        v: value,
        duration: 1.6,
        ease: ease.enter,
        scrollTrigger: { trigger: el, start: "top 85%", once: true },
        onUpdate: () => {
          el.textContent = Math.round(counter.v).toLocaleString("en-NG");
        },
      });
    });
    return () => mm.revert();
  });

  return (
    <div className="flex flex-col gap-2">
      <p className="font-poster text-display leading-none text-kq-navy">
        <span ref={num}>{value.toLocaleString("en-NG")}</span>
        {suffix}
      </p>
      <p className="font-brand text-eyebrow font-semibold text-kq-navy/70 uppercase">{label}</p>
    </div>
  );
}
