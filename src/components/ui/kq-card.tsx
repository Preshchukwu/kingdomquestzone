import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

/**
 * The signature KQ card (design-system §3.1): a 5:7 card with concave notched corners
 * and a dashed inner frame, exactly like the physical Truth or Dare: Spirit Quest deck.
 */

const W = 250;
const H = 350;

/** Rect with concave (inward) quarter-circle corners of radius r, inset by `i`. */
function notchedPath(i: number, r: number) {
  const x0 = i;
  const y0 = i;
  const x1 = W - i;
  const y1 = H - i;
  return [
    `M ${x0 + r} ${y0}`,
    `H ${x1 - r}`,
    `A ${r} ${r} 0 0 0 ${x1} ${y0 + r}`,
    `V ${y1 - r}`,
    `A ${r} ${r} 0 0 0 ${x1 - r} ${y1}`,
    `H ${x0 + r}`,
    `A ${r} ${r} 0 0 0 ${x0} ${y1 - r}`,
    `V ${y0 + r}`,
    `A ${r} ${r} 0 0 0 ${x0 + r} ${y0}`,
    "Z",
  ].join(" ");
}

const FRAME_PATH = notchedPath(10, 18);
const PANEL_PATH = notchedPath(14, 20);

type Variant = "truth" | "dare" | "trivia" | "grace" | "judgement" | "back";

const LOOK: Record<
  Variant,
  { outer: string; panel?: string; text: string; frame: string; label?: string; labelClass: string }
> = {
  truth: {
    outer: "fill-kq-blue",
    text: "text-kq-ink",
    frame: "stroke-kq-white/70",
    label: "TRUTH",
    labelClass: "text-kq-white",
  },
  dare: {
    outer: "fill-kq-coral",
    text: "text-kq-ink",
    frame: "stroke-kq-white/70",
    label: "DARE",
    labelClass: "text-kq-white",
  },
  trivia: {
    outer: "fill-kq-navy",
    text: "text-kq-white",
    frame: "stroke-kq-blue/70",
    label: "TRIVIA",
    labelClass: "text-kq-white",
  },
  grace: {
    outer: "fill-kq-blue",
    panel: "fill-kq-navy",
    text: "text-kq-white",
    frame: "stroke-kq-white/60",
    label: "GRACE",
    labelClass: "bg-kq-blue text-kq-white",
  },
  judgement: {
    outer: "fill-kq-coral",
    panel: "fill-kq-navy",
    text: "text-kq-white",
    frame: "stroke-kq-white/60",
    label: "JUDGEMENT DAY",
    labelClass: "bg-kq-coral text-kq-white",
  },
  back: { outer: "fill-kq-blue", panel: "fill-kq-navy", text: "text-kq-blue", frame: "stroke-kq-blue", labelClass: "" },
};

export type KqCardProps = {
  variant?: Variant;
  /** The prompt printed on the card face. */
  children?: ReactNode;
  className?: string;
  /** Visually hide the header wordmark (e.g. for tiny cards). */
  compact?: boolean;
};

export function KqCard({ variant = "truth", children, className, compact = false }: KqCardProps) {
  const look = LOOK[variant];
  const isRuleCard = variant === "grace" || variant === "judgement";

  return (
    <div
      className={cn(
        "relative aspect-[5/7] w-full select-none [container-type:inline-size] drop-shadow-[0_24px_40px_rgb(4_49_74/0.35)]",
        className,
      )}
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 size-full" aria-hidden>
        <rect width={W} height={H} rx={14} className={look.outer} />
        {look.panel ? <path d={PANEL_PATH} className={look.panel} /> : null}
        <path
          d={FRAME_PATH}
          fill="none"
          strokeWidth={1.5}
          strokeDasharray="7 6"
          vectorEffect="non-scaling-stroke"
          className={look.frame}
        />
      </svg>

      <div className={cn("relative flex size-full flex-col items-center px-[11%] py-[9%] text-center", look.text)}>
        {!compact ? <CardWordmark variant={variant} /> : null}

        {variant === "back" ? (
          <p className="mt-auto pb-[4%] font-brand text-[5cqi] font-semibold uppercase tracking-[0.2em] text-kq-blue">
            @kingdomquestzone
          </p>
        ) : (
          <>
            <div className="flex flex-1 items-center justify-center">
              <p className="font-sans text-[8cqi] leading-snug font-bold">{children}</p>
            </div>
            {look.label ? (
              <p
                className={cn(
                  "font-brand font-bold leading-none",
                  isRuleCard
                    ? "rounded-[50%] px-[9%] py-[6%] text-[9cqi]"
                    : "text-[17cqi] [text-shadow:0_3px_0_rgb(4_49_74/0.45)]",
                  look.labelClass,
                )}
              >
                {look.label}
              </p>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}

/** Lightweight typographic stand-in for the deck logo until the vector logo is supplied. TODO(owner): SVG logo. */
function CardWordmark({ variant }: { variant: Variant }) {
  const big = variant === "back";
  return (
    <div className={cn("flex flex-col items-center", big ? "mt-auto" : "")}>
      <span
        className={cn(
          "font-brand font-bold uppercase leading-[0.85]",
          big ? "text-[12cqi] text-kq-blue" : "text-[9cqi] text-kq-white [text-shadow:0_2px_0_var(--color-kq-navy)]",
        )}
      >
        Truth
        <span className="mx-[0.15em] align-middle text-[0.45em]">or</span>
        Dare
      </span>
      <span
        className={cn(
          "mt-[3%] rotate-[-3deg] px-[5%] font-brand text-[4cqi] font-semibold uppercase tracking-[0.12em]",
          big ? "bg-kq-blue text-kq-navy" : "bg-kq-coral text-kq-white",
        )}
      >
        Spirit Quest
      </span>
    </div>
  );
}
