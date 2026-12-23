import { BookOpen, X } from "lucide-react";

import type { MatchPair } from "@/content/kingdom-match-sample";
import type { MatchState } from "@/games/kingdom-match/engine";
import { cn } from "@/lib/cn";

function Tile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-kq-navy px-3 py-2 text-center shadow-[0_4px_0_0_var(--color-kq-blue-700)] sm:px-4">
      <p className="font-brand text-[0.65rem] font-semibold tracking-[0.16em] text-kq-sky uppercase">{label}</p>
      <p className="font-poster text-xl leading-tight text-kq-white tabular-nums sm:text-2xl">{value}</p>
    </div>
  );
}

/** Solo: moves / time / pairs. Multiplayer: one chip per player, the current turn highlighted. */
export function GameHud({ game, clock }: { game: MatchState; clock: string }) {
  const totalPairs = game.cards.length / 2;
  if (game.players.length === 1) {
    return (
      <div className="mx-auto grid w-full max-w-md grid-cols-3 gap-2 sm:gap-3">
        <Tile label="Moves" value={String(game.moves)} />
        <Tile label="Time" value={clock} />
        <Tile label="Pairs" value={`${game.matched.length}/${totalPairs}`} />
      </div>
    );
  }
  return (
    <ul className="mx-auto flex w-full max-w-2xl flex-wrap justify-center gap-2" aria-label="Scores">
      {game.players.map((name, i) => {
        const active = i === game.turn && game.finishedAt === null;
        return (
          <li
            key={i}
            aria-current={active ? "true" : undefined}
            className={cn(
              "flex min-w-[8.5rem] flex-1 items-center justify-between gap-3 rounded-2xl px-4 py-2 transition-colors sm:flex-none",
              active
                ? "bg-kq-sun text-kq-navy shadow-[0_4px_0_0_var(--color-heritage-rust)]"
                : "bg-kq-navy text-kq-cream",
            )}
          >
            <span className="min-w-0">
              <span
                className={cn(
                  "block text-[0.65rem] font-bold tracking-[0.14em] uppercase",
                  active ? "text-kq-navy/70" : "text-kq-sky",
                )}
              >
                {active ? "Your turn" : `Player ${i + 1}`}
              </span>
              <span className="block truncate font-brand font-bold">{name}</span>
            </span>
            <span className="font-poster text-2xl tabular-nums">{game.scores[i]}</span>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * The verse for the latest pair. Beside the board from lg; on smaller screens a banner pinned to
 * the bottom that can be dismissed (it never blocks the board for long).
 */
export function VersePanel({
  pair,
  hiddenOnPhones,
  onDismiss,
}: {
  pair: MatchPair | undefined;
  hiddenOnPhones: boolean;
  onDismiss: () => void;
}) {
  return (
    <aside
      aria-label="Verse"
      className={cn(
        "rounded-panel bg-kq-cream p-5 text-kq-ink shadow-float sm:p-6",
        "fixed inset-x-3 bottom-3 z-20 lg:static lg:inset-auto lg:z-auto",
        hiddenOnPhones && "max-lg:hidden",
      )}
    >
      {pair ? (
        <div key={pair.id} className="animate-[kq-rise_0.45s_var(--ease-enter)] motion-reduce:animate-none">
          <div className="flex items-start justify-between gap-3">
            <p className="font-brand text-eyebrow font-semibold text-kq-coral-700 uppercase">Match! {pair.word}</p>
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Hide verse"
              className="-mt-2 -mr-2 grid size-10 shrink-0 place-items-center rounded-full text-kq-ink/60 hover:bg-kq-navy/10 lg:hidden"
            >
              <X className="size-5" aria-hidden />
            </button>
          </div>
          <blockquote className="mt-2 font-brand text-lg leading-snug font-semibold text-kq-navy sm:text-xl">
            “{pair.verse}”
          </blockquote>
          <p className="mt-2 font-brand text-sm font-bold text-kq-blue-700">{pair.reference} (KJV)</p>
        </div>
      ) : (
        <div className="text-center">
          <BookOpen className="mx-auto size-8 text-kq-blue-700" aria-hidden />
          <p className="mt-3 font-brand text-lg font-bold text-kq-navy">Find a pair to reveal its verse.</p>
        </div>
      )}
    </aside>
  );
}
