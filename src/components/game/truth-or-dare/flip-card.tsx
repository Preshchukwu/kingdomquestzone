"use client";

import { useEffect, useState } from "react";

import { KqCard } from "@/components/ui/kq-card";
import type { TodCard } from "@/games/truth-or-dare/engine";
import { cn } from "@/lib/cn";

/**
 * A Spirit Quest card that arrives face down and flips up (kq-flip CSS; under reduced motion the
 * faces crossfade). Remount it with a new `key` for each card.
 */
export function FlipCard({ card, className }: { card: TodCard; className?: string }) {
  const [up, setUp] = useState(false);
  useEffect(() => {
    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => setUp(true));
    });
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
  }, []);

  return (
    <div className={cn("kq-flip aspect-[5/7]", className)} data-up={up}>
      <div className="kq-flip-inner">
        <div className="kq-flip-face kq-flip-back" aria-hidden>
          <KqCard variant="back" />
        </div>
        <div className="kq-flip-face kq-flip-front">
          <KqCard variant={card.type}>{card.text}</KqCard>
        </div>
      </div>
    </div>
  );
}

/** The face-down draw pile: a few offset backs so it reads as a deck. */
export function DeckStack({ left, className }: { left: number; className?: string }) {
  const layers = Math.min(3, Math.max(0, left - 1));
  return (
    <div className={cn("relative aspect-[5/7]", className)} aria-hidden>
      {Array.from({ length: layers }, (_, i) => (
        <div
          key={i}
          className="absolute inset-0"
          style={{ translate: `${(layers - i) * 5}px ${(layers - i) * 5}px`, rotate: `${(layers - i) * 1.5}deg` }}
        >
          <KqCard variant="back" />
        </div>
      ))}
      {left > 0 ? (
        <div className="absolute inset-0">
          <KqCard variant="back" />
        </div>
      ) : null}
    </div>
  );
}
