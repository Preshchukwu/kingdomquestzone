import { Fragment, type CSSProperties } from "react";

import { cn } from "@/lib/cn";
import { Sparkle } from "./glyphs";

type Props = {
  items: readonly string[];
  tone?: "blue" | "navy" | "coral";
  /** Slight tilt like the Groovory / Playgrid rails. */
  tilted?: boolean;
  /** Seconds for one full loop. */
  duration?: number;
  className?: string;
};

const TONES = {
  blue: "bg-kq-blue text-kq-navy",
  navy: "bg-kq-navy text-kq-cream",
  coral: "bg-kq-coral text-kq-ink",
} as const;

/** Infinite Anton ticker separated by 4-point stars. Pauses on hover; stops under reduced motion. */
export function Marquee({ items, tone = "blue", tilted = false, duration = 30, className }: Props) {
  const row = (hidden: boolean) => (
    <div className="flex shrink-0 items-center gap-8 pr-8" aria-hidden={hidden || undefined}>
      {items.map((item, i) => (
        <Fragment key={`${item}-${i}`}>
          <span className="font-poster text-[clamp(2rem,5vw,4rem)] uppercase leading-none tracking-wide">{item}</span>
          <Sparkle className="size-[clamp(1rem,2.4vw,1.75rem)] shrink-0" />
        </Fragment>
      ))}
    </div>
  );

  return (
    <div className={cn("relative overflow-hidden py-4", TONES[tone], tilted && "-rotate-2 scale-[1.03]", className)}>
      <div
        className="group flex w-max animate-marquee hover:[animation-play-state:paused]"
        style={{ "--marquee-duration": `${duration}s` } as CSSProperties}
      >
        {row(false)}
        {row(true)}
      </div>
      <p className="sr-only">{items.join(", ")}</p>
    </div>
  );
}
