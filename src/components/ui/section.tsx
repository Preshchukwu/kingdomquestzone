import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/cn";
import { Eyebrow } from "./eyebrow";

const TONES = {
  cream: "bg-kq-cream text-kq-ink",
  white: "bg-kq-white text-kq-ink",
  navy: "bg-kq-navy text-kq-cream",
  night: "bg-kq-navy-900 text-kq-cream",
  blue: "bg-kq-blue text-kq-navy",
} as const;

const DARK = new Set<keyof typeof TONES>(["navy", "night"]);

/** Standard content section: consistent width, padding, eyebrow + heading. */
export function Section({
  eyebrow,
  title,
  intro,
  tone = "cream",
  id,
  children,
  className,
  ...props
}: Omit<ComponentProps<"section">, "title"> & {
  eyebrow?: string;
  title?: ReactNode;
  intro?: ReactNode;
  tone?: keyof typeof TONES;
}) {
  const dark = DARK.has(tone);
  const headingId = id ? `${id}-title` : undefined;
  return (
    <section
      id={id}
      aria-labelledby={title ? headingId : undefined}
      className={cn("scroll-mt-24", TONES[tone], className)}
      {...props}
    >
      <div className="mx-auto max-w-[80rem] px-5 py-[clamp(4rem,8vw,6.5rem)] lg:px-10">
        {eyebrow ? (
          <Eyebrow
            className={dark ? "text-kq-sky" : tone === "blue" ? "text-kq-navy" : "text-kq-coral-700"}
            dot={dark ? "bg-kq-sun" : "bg-kq-coral"}
          >
            {eyebrow}
          </Eyebrow>
        ) : null}
        {title ? (
          <h2
            id={headingId}
            className={cn(
              "mt-4 max-w-3xl font-brand text-h2 font-bold text-balance",
              dark ? "text-kq-white" : "text-kq-navy",
            )}
          >
            {title}
          </h2>
        ) : null}
        {intro ? (
          <div className={cn("mt-4 max-w-2xl text-lead font-medium", dark ? "text-kq-cream/80" : "text-kq-ink/80")}>
            {intro}
          </div>
        ) : null}
        <div className={cn(title || eyebrow ? "mt-10 lg:mt-12" : undefined)}>{children}</div>
      </div>
    </section>
  );
}

/** A numbered step (how booking / ordering works). */
export function Steps({
  steps,
  dark = false,
}: {
  steps: readonly { title: string; body: ReactNode }[];
  dark?: boolean;
}) {
  return (
    <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {steps.map((s, i) => (
        <li
          key={s.title}
          className={cn(
            "relative rounded-card p-6 shadow-chunk-sm",
            dark ? "bg-kq-navy-900 text-kq-cream" : "bg-kq-white text-kq-ink",
          )}
        >
          <span className="font-poster text-4xl text-kq-coral">0{i + 1}</span>
          <h3 className={cn("mt-3 font-brand text-h3 font-bold", dark ? "text-kq-white" : "text-kq-navy")}>
            {s.title}
          </h3>
          <div className={cn("mt-2 text-body font-medium", dark ? "text-kq-cream/75" : "text-kq-ink/75")}>{s.body}</div>
        </li>
      ))}
    </ol>
  );
}
