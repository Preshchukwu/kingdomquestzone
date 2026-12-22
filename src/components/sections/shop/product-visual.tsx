import { KqCard } from "@/components/ui/kq-card";
import { MatchCardBack, MatchCardFace } from "@/components/ui/match-card";
import { TuckBox } from "@/components/ui/tuck-box";
import { MATCH_SAMPLE_PAIRS } from "@/content/kingdom-match-sample";
import type { ShopProduct } from "@/content/products";

function Phone({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative aspect-[9/17] w-[7.5rem] rounded-[1.4rem] border-[5px] border-kq-navy bg-kq-navy-900 p-2 shadow-float transition-transform duration-500 ease-[var(--ease-pop)] group-hover:-rotate-3 group-hover:-translate-y-1">
      <div className="absolute top-1.5 left-1/2 h-1 w-8 -translate-x-1/2 rounded-full bg-kq-navy" />
      <div className="grid size-full place-items-center">{children}</div>
    </div>
  );
}

/** Illustrations for the four shop products (no photos needed). */
export function ProductVisual({ visual }: { visual: ShopProduct["visual"] }) {
  switch (visual) {
    case "tuck-box":
      return <TuckBox />;
    case "tod-digital":
      return (
        <Phone>
          <KqCard variant="truth" compact className="w-[92%] drop-shadow-none">
            If your prayer life had a nickname, what would it be?
          </KqCard>
        </Phone>
      );
    case "match-digital": {
      const pairs = MATCH_SAMPLE_PAIRS.slice(0, 3);
      return (
        <div className="grid w-[11rem] grid-cols-3 gap-1.5 transition-transform duration-500 ease-[var(--ease-pop)] group-hover:rotate-2">
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const p = pairs[i % 3]!;
            return (
              <div key={i} className="aspect-[5/7]">
                {i % 2 === 0 ? (
                  <MatchCardFace word={p.word} pattern={p.pattern} palette={p.palette} />
                ) : (
                  <MatchCardBack />
                )}
              </div>
            );
          })}
        </div>
      );
    }
    case "bundle": {
      const p = MATCH_SAMPLE_PAIRS[1]!;
      return (
        <div className="relative h-44 w-44">
          <div className="absolute top-2 left-2 w-[5.5rem] -rotate-12 transition-transform duration-500 group-hover:-rotate-20">
            <KqCard variant="back" />
          </div>
          <div className="absolute top-0 right-2 w-[5.5rem] rotate-12 transition-transform duration-500 group-hover:rotate-20">
            <div className="aspect-[5/7]">
              <MatchCardFace word={p.word} pattern={p.pattern} palette={p.palette} />
            </div>
          </div>
          <div className="absolute top-6 left-1/2 w-[6rem] -translate-x-1/2 transition-transform duration-500 group-hover:-translate-y-2">
            <KqCard variant="dare" compact>
              Act like Jonah trying to escape from God&apos;s assignment.
            </KqCard>
          </div>
        </div>
      );
    }
  }
}
