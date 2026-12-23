"use client";

import { useRef, useState, type CSSProperties, type KeyboardEvent } from "react";

import { MatchCardBack, MatchCardFace } from "@/components/ui/match-card";
import type { MatchPair } from "@/content/kingdom-match-sample";
import { isFaceUp, isPendingMiss, type MatchState } from "@/games/kingdom-match/engine";
import { cn } from "@/lib/cn";

/** Tailwind's `sm` breakpoint (40rem): board switches from `cols` to `colsWide` columns. */
const WIDE = "(min-width: 40rem)";

/**
 * The face-down grid. Sized so the whole board fits on screen (width limited by the available
 * height), with a roving tabindex: arrow keys move, Enter/Space flips.
 */
export function MatchBoard({
  game,
  pairs,
  cols,
  colsWide,
  onFlip,
  className,
}: {
  game: MatchState;
  pairs: ReadonlyMap<string, MatchPair>;
  cols: number;
  colsWide: number;
  onFlip: (index: number) => void;
  className?: string;
}) {
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [focusIdx, setFocusIdx] = useState(0);
  const pendingMiss = isPendingMiss(game);
  const n = game.cards.length;

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const c = window.matchMedia(WIDE).matches ? colsWide : cols;
    const delta = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: c, ArrowUp: -c }[e.key];
    if (delta === undefined) return;
    e.preventDefault();
    const next = Math.min(n - 1, Math.max(0, focusIdx + delta));
    setFocusIdx(next);
    cardRefs.current[next]?.focus();
  };

  // Board width = available height × (cols / rows) × card ratio (5:7), so tall boards never overflow.
  const ratio = (c: number) => (c * 5) / (Math.ceil(n / c) * 7);
  const style = {
    "--cols": cols,
    "--cols-wide": colsWide,
    "--ratio": ratio(cols),
    "--ratio-wide": ratio(colsWide),
  } as CSSProperties;

  return (
    <div
      role="group"
      aria-label="Kingdom Match board. Use arrow keys to move, Enter or Space to flip."
      onKeyDown={onKeyDown}
      style={style}
      className={cn(
        "mx-auto grid w-full gap-2 sm:gap-3",
        "grid-cols-[repeat(var(--cols),minmax(0,1fr))] sm:grid-cols-[repeat(var(--cols-wide),minmax(0,1fr))]",
        "max-w-[max(16rem,calc((100svh-var(--board-chrome,13rem))*var(--ratio)))]",
        "sm:max-w-[max(22rem,calc((100svh-var(--board-chrome,13rem))*var(--ratio-wide)))]",
        className,
      )}
    >
      {game.cards.map((card, i) => {
        const pair = pairs.get(card.pairId);
        if (!pair) return null;
        const up = isFaceUp(game, i);
        const matched = game.matched.includes(card.pairId);
        const missing = pendingMiss && game.open.includes(i);
        return (
          <button
            key={card.key}
            ref={(el) => {
              cardRefs.current[i] = el;
            }}
            type="button"
            tabIndex={i === focusIdx ? 0 : -1}
            onFocus={() => setFocusIdx(i)}
            onClick={() => onFlip(i)}
            aria-label={`Card ${i + 1}, ${up ? `${pair.word}${matched ? ", matched" : ""}` : "face down"}`}
            aria-disabled={matched || undefined}
            className={cn(
              "kq-flip aspect-[5/7] rounded-[10px] transition-transform duration-200",
              !up && "hover:-translate-y-1 hover:rotate-1",
              matched && "scale-[0.96]",
              missing && "animate-[kq-shake_0.4s_ease-in-out]",
            )}
            data-up={up}
          >
            <span className="kq-flip-inner block">
              <span className="kq-flip-face kq-flip-back block">
                <MatchCardBack />
              </span>
              <span className="kq-flip-face kq-flip-front block">
                <MatchCardFace
                  word={pair.word}
                  pattern={pair.pattern}
                  palette={pair.palette}
                  className={cn(matched && "shadow-[0_0_0_3px_var(--color-kq-sun)]")}
                />
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
