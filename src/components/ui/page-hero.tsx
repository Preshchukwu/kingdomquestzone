import type { ReactNode } from "react";

import { cn } from "@/lib/cn";
import { BackToList } from "./back-to-list";
import { Eyebrow } from "./eyebrow";
import { PatternBand, type PatternVariant } from "./pattern-band";

const TONES = {
  blue: {
    bg: "bg-kq-blue",
    title: "text-kq-navy",
    text: "text-kq-navy/85",
    eyebrow: "text-kq-navy",
    dot: "bg-kq-coral",
  },
  navy: {
    bg: "bg-kq-navy",
    title: "text-kq-white",
    text: "text-kq-cream/80",
    eyebrow: "text-kq-sky",
    dot: "bg-kq-sun",
  },
  cream: {
    bg: "bg-kq-cream",
    title: "text-kq-navy",
    text: "text-kq-ink/80",
    eyebrow: "text-kq-coral-700",
    dot: "bg-kq-coral",
  },
  coral: { bg: "bg-kq-coral", title: "text-kq-ink", text: "text-kq-ink/85", eyebrow: "text-kq-ink", dot: "bg-kq-navy" },
} as const;

/**
 * Top banner for inner pages. Leaves room for the floating header, and ends in a heritage
 * pattern band so every page carries the Kingdom Match borders.
 */
export function PageHero({
  eyebrow,
  title,
  intro,
  aside,
  children,
  tone = "blue",
  pattern = "wave",
  titleId = "page-title",
  back,
}: {
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  /** Visual on the right from lg (stacks below on phones). */
  aside?: ReactNode;
  /** Buttons etc. under the intro. */
  children?: ReactNode;
  tone?: keyof typeof TONES;
  pattern?: PatternVariant;
  titleId?: string;
  /** Link back to the listing page, e.g. { href: "/games", label: "All games" }. */
  back?: { href: string; label: string };
}) {
  const t = TONES[tone];
  return (
    <section aria-labelledby={titleId} className={cn("relative isolate overflow-hidden", t.bg)}>
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(45%_60%_at_85%_20%,rgb(255_255_255/0.22),transparent_70%)]"
      />
      <div
        className={cn(
          "mx-auto grid max-w-[80rem] items-center gap-10 px-5 pt-32 pb-14 sm:pt-36 lg:px-10 lg:pb-20",
          aside && "lg:grid-cols-[1.15fr_0.85fr]",
        )}
      >
        <div>
          {back ? <BackToList href={back.href} label={back.label} className={cn("mb-4", t.eyebrow)} /> : null}
          <Eyebrow className={t.eyebrow} dot={t.dot}>
            {eyebrow}
          </Eyebrow>
          <h1 id={titleId} className={cn("mt-4 max-w-3xl font-brand text-h1 font-bold text-balance", t.title)}>
            {title}
          </h1>
          {intro ? <div className={cn("mt-5 max-w-2xl text-lead font-medium", t.text)}>{intro}</div> : null}
          {children ? <div className="mt-8 flex flex-wrap gap-3">{children}</div> : null}
        </div>
        {aside ? <div className="relative">{aside}</div> : null}
      </div>
      <PatternBand variant={pattern} className="bg-heritage-deep" height={40} />
    </section>
  );
}
