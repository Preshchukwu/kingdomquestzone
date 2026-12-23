import { KqCard } from "@/components/ui/kq-card";
import { CARD_TYPES } from "@/content/card-types";
import { MatchCardFace } from "@/components/ui/match-card";
import { MATCH_SAMPLE_PAIRS } from "@/content/kingdom-match-sample";
import type { GameInfo } from "@/content/games";

/** A small fanned stack of a game's cards, for game tiles and heroes (static, no JS). */
export function GameVisual({ slug, className }: { slug: GameInfo["slug"]; className?: string }) {
  if (slug === "truth-or-dare") {
    return (
      <div className={className} aria-hidden>
        <div className="relative mx-auto aspect-[4/3] w-full max-w-sm">
          <KqCard variant="dare" compact className="absolute top-[8%] left-[6%] w-[38%] -rotate-12">
            {CARD_TYPES[1]?.prompt}
          </KqCard>
          <KqCard variant="truth" compact className="absolute top-[2%] left-[31%] z-10 w-[38%] rotate-2">
            {CARD_TYPES[0]?.prompt}
          </KqCard>
          <KqCard variant="back" className="absolute top-[10%] right-[6%] w-[38%] rotate-12" />
        </div>
      </div>
    );
  }
  const [a, b, c] = MATCH_SAMPLE_PAIRS;
  return (
    <div className={className} aria-hidden>
      <div className="relative mx-auto aspect-[4/3] w-full max-w-sm">
        {[a, b, c].map((p, i) =>
          p ? (
            <div
              key={p.id}
              className="absolute top-[8%] aspect-[5/7] w-[34%] drop-shadow-[0_18px_30px_rgb(4_49_74/0.35)]"
              style={{ left: `${8 + i * 25}%`, rotate: `${(i - 1) * 10}deg`, zIndex: i === 1 ? 2 : 1 }}
            >
              <MatchCardFace word={p.word} pattern={p.pattern} palette={p.palette} />
            </div>
          ) : null,
        )}
      </div>
    </div>
  );
}
