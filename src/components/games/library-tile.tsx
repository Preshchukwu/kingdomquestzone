import { Lock, Play } from "lucide-react";

import { ButtonLink } from "@/components/ui/button";
import type { GameInfo } from "@/content/games";
import { cn } from "@/lib/cn";
import { GameVisual } from "./game-visual";

/** A game in "My games": owned → Play; not owned → Try demo / Get it. */
export function LibraryTile({ game, owned, index }: { game: GameInfo; owned: boolean; index: number }) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-panel bg-kq-white shadow-chunk">
      <div className={cn("relative px-6 pt-8 pb-2", index === 0 ? "bg-kq-blue" : "bg-heritage-deep")}>
        <GameVisual slug={game.slug} className={cn(!owned && "opacity-80 saturate-75")} />
        {!owned ? (
          <span className="absolute top-4 right-4 flex items-center gap-1.5 rounded-pill bg-kq-navy px-3 py-1.5 text-xs font-bold text-kq-white uppercase">
            <Lock className="size-3.5" aria-hidden /> Not owned yet
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h2 className="font-brand text-h3 font-bold text-kq-navy">{game.name}</h2>
        <p className="mt-1 text-small font-medium text-kq-ink/70">{game.tagline}</p>
        <div className="mt-auto flex flex-wrap gap-3 pt-6">
          {owned ? (
            <ButtonLink href={`/play/${game.slug}`} variant="primary" icon={<Play className="size-5" />}>
              Play
            </ButtonLink>
          ) : (
            <>
              <ButtonLink href={`/shop/${game.productSlugs[0]}`} variant="buy">
                Get it
              </ButtonLink>
              <ButtonLink href={`/games/${game.slug}#demo`} variant="ghost">
                Try the demo
              </ButtonLink>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
