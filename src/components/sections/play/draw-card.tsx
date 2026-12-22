"use client";

import { Shuffle } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { KqCard } from "@/components/ui/kq-card";
import { CARD_TYPES } from "@/content/card-types";

/** "Draw a card": one-tap sample Truth or Dare draw (sample cards only). */
export function DrawCard() {
  const [drawn, setDrawn] = useState<number | null>(null);
  const [up, setUp] = useState(false);
  const [count, setCount] = useState(0);

  // Flip the freshly drawn card face-up on the next frame so the flip animates.
  useEffect(() => {
    if (drawn === null) return;
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setUp(true)));
    return () => cancelAnimationFrame(id);
  }, [drawn, count]);

  const draw = () => {
    setUp(false);
    setDrawn((prev) => {
      let next = Math.floor(Math.random() * CARD_TYPES.length);
      if (next === prev) next = (next + 1) % CARD_TYPES.length;
      return next;
    });
    setCount((c) => c + 1);
  };

  const card = drawn === null ? null : CARD_TYPES[drawn]!;

  return (
    <div className="grid items-center gap-10 md:grid-cols-[auto_1fr] md:gap-16">
      <div className="relative mx-auto w-[min(70vw,17rem)]">
        {/* deck under the drawn card */}
        <div aria-hidden className="absolute inset-0 translate-x-3 translate-y-3 rotate-6">
          <KqCard variant="back" />
        </div>
        <div aria-hidden className="absolute inset-0 translate-x-1.5 translate-y-1.5 rotate-3">
          <KqCard variant="back" />
        </div>
        <div className="kq-flip relative aspect-[5/7]" data-up={up && card !== null}>
          <div className="kq-flip-inner">
            <div className="kq-flip-face kq-flip-back" aria-hidden>
              <KqCard variant="back" />
            </div>
            <div className="kq-flip-face kq-flip-front">
              {card ? <KqCard variant={card.variant}>{card.prompt}</KqCard> : null}
            </div>
          </div>
        </div>
      </div>

      <div className="text-center md:text-left">
        <p className="font-brand text-eyebrow font-semibold text-kq-sun uppercase">Truth or Dare: Spirit Quest</p>
        <p className="mt-3 font-brand text-h3 font-bold text-kq-white" aria-live="polite">
          {card ? `${card.name}! ${card.prompt}` : "Tap to draw your first card."}
        </p>
        {card ? <p className="mt-3 text-body font-medium text-kq-cream/80">{card.mechanic}</p> : null}
        <div className="mt-7 flex justify-center md:justify-start">
          <Button size="lg" variant="primary" onClick={draw} icon={<Shuffle className="size-5" />}>
            {card ? "Draw another" : "Draw a card"}
          </Button>
        </div>
        <p className="mt-4 text-small text-kq-cream/60">Sample cards only. The full deck has 40.</p>
      </div>
    </div>
  );
}
