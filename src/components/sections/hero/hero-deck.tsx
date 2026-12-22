import type { CSSProperties } from "react";

import { Burst } from "@/components/ui/glyphs";
import { KqCard, type KqCardProps } from "@/components/ui/kq-card";

/**
 * 2D centrepiece: a hand of real sample cards (docs/brand/), dealt by HeroMotion.
 * Each card nests four layers so their transforms never fight:
 *   [data-hero-card]    static CSS position + rotation (final layout)
 *   [data-hero-scroll]  scroll-out parallax (by depth)
 *   [data-hero-pointer] cursor parallax + 3D tilt (by depth)
 *   [data-hero-deal]    deal-in, then idle float
 * DOM order is back → front, which is also the deal order.
 */
type HandCard = {
  variant: NonNullable<KqCardProps["variant"]>;
  prompt: string;
  left: string;
  top: string;
  width: string;
  rot: number;
  depth: number;
};

const HAND: readonly HandCard[] = [
  {
    variant: "trivia",
    prompt: "Can someone be genuinely gifted by God but still lack good character? Explain.",
    left: "3%",
    top: "4%",
    width: "40%",
    rot: -15,
    depth: 0.35,
  },
  {
    variant: "judgement",
    prompt: "Pick the next card and give it to any friend of your choice",
    left: "57%",
    top: "1%",
    width: "40%",
    rot: 13,
    depth: 0.45,
  },
  {
    variant: "dare",
    prompt: "Act like Jonah trying to escape from God's assignment.",
    left: "0%",
    top: "29%",
    width: "45%",
    rot: -8,
    depth: 0.7,
  },
  {
    variant: "grace",
    prompt: "You can view the next 5 cards, choose any card amongst them and play your turn",
    left: "55%",
    top: "25%",
    width: "45%",
    rot: 9,
    depth: 0.8,
  },
  {
    variant: "truth",
    prompt: "If your prayer life had a nickname, what would it be?",
    left: "24%",
    top: "15%",
    width: "52%",
    rot: -2,
    depth: 1,
  },
];

const FLYERS = [
  { label: "+1 Grace", className: "bg-kq-white text-kq-blue-700", left: "8%", top: "82%", lite: true },
  { label: "Amen!", className: "bg-kq-navy text-kq-white", left: "74%", top: "86%", lite: true },
  { label: "Hallelujah!", className: "bg-kq-coral text-kq-ink", left: "40%", top: "92%", lite: false },
] as const;

export function HeroDeck() {
  return (
    <div
      data-hero-stage
      role="img"
      aria-label="A hand of Truth or Dare: Spirit Quest cards: Truth, Dare, Trivia, Grace and Judgement Day"
      className="relative mx-auto aspect-[1/1.05] w-full max-w-[22rem] sm:max-w-[30rem] lg:max-w-[34rem]"
    >
      {HAND.map((card) => (
        <div
          key={card.variant}
          data-hero-card
          data-rot={card.rot}
          className="absolute"
          style={
            { left: card.left, top: card.top, width: card.width, rotate: `${card.rot}deg` } satisfies CSSProperties
          }
        >
          <div data-hero-scroll data-depth={card.depth}>
            <div data-hero-pointer data-depth={card.depth}>
              <div data-hero-deal data-reveal className="will-change-transform">
                <KqCard variant={card.variant}>{card.prompt}</KqCard>
              </div>
            </div>
          </div>
        </div>
      ))}

      {/* Sticker (design-system §5): CSS holds the resting tilt, GSAP pops the inner layer in. */}
      <div className="absolute -top-2 left-[-2%] w-[26%] -rotate-12 sm:-left-6">
        <div data-hero-sticker data-reveal className="group relative">
          <Burst className="w-full text-kq-sun drop-shadow-[0_4px_0_var(--color-kq-navy)] transition-transform duration-500 ease-[var(--ease-pop)] group-hover:rotate-[18deg]" />
          <span className="absolute inset-0 grid place-items-center text-center font-brand text-[clamp(0.7rem,2.6vw,1rem)] leading-none font-bold text-kq-navy uppercase">
            Clean
            <br />
            fun!
          </span>
        </div>
      </div>

      {/* Flyers: decorative reactions rising on curved paths. Two in lite mode. */}
      {FLYERS.map((f) => (
        <span
          key={f.label}
          data-hero-flyer
          data-reveal
          aria-hidden
          className={`absolute rounded-pill px-3 py-1 font-brand text-sm font-semibold whitespace-nowrap shadow-chunk-sm ${f.className} ${f.lite ? "" : "[html.lite_&]:hidden"}`}
          style={{ left: f.left, top: f.top }}
        >
          {f.label}
        </span>
      ))}
    </div>
  );
}
