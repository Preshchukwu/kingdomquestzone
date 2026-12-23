"use client";

import { RotateCcw, Settings2, Trophy } from "lucide-react";
import { useEffect, useRef } from "react";

import { burstConfetti } from "@/components/motion/confetti";
import { Button } from "@/components/ui/button";
import type { MatchPair } from "@/content/kingdom-match-sample";
import { elapsedMs, formatClock, leaders, type MatchState } from "@/games/kingdom-match/engine";
import { cn } from "@/lib/cn";

/** End of game: result, scores, every verse found, and what to do next. */
export function ResultsScreen({
  game,
  pairs,
  newBest,
  onReplay,
  onSettings,
}: {
  game: MatchState;
  pairs: ReadonlyMap<string, MatchPair>;
  newBest: boolean;
  onReplay: () => void;
  onSettings: () => void;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  const solo = game.players.length === 1;
  const top = leaders(game);
  const time = formatClock(elapsedMs(game, game.finishedAt ?? 0));

  // Move focus to the result so keyboard and screen-reader users land on it; celebrate once.
  useEffect(() => {
    heading.current?.focus();
    if (heading.current) burstConfetti(heading.current);
  }, []);

  const title = solo ? "Board cleared!" : top.length > 1 ? "It's a tie!" : `${game.players[top[0] ?? 0]} wins!`;
  const ranked = game.players
    .map((name, i) => ({ name, score: game.scores[i] ?? 0, i }))
    .sort((a, b) => b.score - a.score);

  return (
    <div className="mx-auto w-full max-w-2xl">
      <div className="rounded-panel bg-kq-navy p-6 text-center sm:p-10">
        <Trophy className="mx-auto size-14 text-kq-sun" aria-hidden />
        <h1 ref={heading} tabIndex={-1} className="mt-4 font-brand text-h1 font-bold text-kq-white outline-none">
          {title}
        </h1>
        {solo ? (
          <>
            <p className="mt-3 text-lead font-medium text-kq-cream/80">
              {game.cards.length / 2} pairs in <strong className="text-kq-white">{game.moves} moves</strong> ·{" "}
              <strong className="text-kq-white">{time}</strong>
            </p>
            {newBest ? (
              <p className="mt-4 inline-flex rounded-pill bg-kq-sun px-4 py-1.5 font-brand font-bold text-kq-navy">
                New personal best!
              </p>
            ) : null}
          </>
        ) : (
          <ol className="mx-auto mt-6 max-w-sm space-y-2 text-left">
            {ranked.map((p, place) => (
              <li
                key={p.i}
                className={cn(
                  "flex items-center justify-between rounded-2xl px-4 py-3",
                  top.includes(p.i) ? "bg-kq-sun text-kq-navy" : "bg-kq-navy-900 text-kq-cream",
                )}
              >
                <span className="font-brand font-bold">
                  {place + 1}. {p.name}
                </span>
                <span className="font-poster text-2xl tabular-nums">
                  {p.score} <span className="sr-only">pairs</span>
                </span>
              </li>
            ))}
          </ol>
        )}
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button variant="buy" size="lg" onClick={onReplay} icon={<RotateCcw className="size-5" />}>
            Play again
          </Button>
          <Button
            variant="ghost"
            size="lg"
            onClick={onSettings}
            className="border-kq-sky text-kq-sky hover:bg-kq-sky hover:text-kq-navy"
            icon={<Settings2 className="size-5" />}
          >
            Change settings
          </Button>
        </div>
      </div>

      <section aria-labelledby="verses-found" className="mt-8">
        <h2 id="verses-found" className="font-brand text-h3 font-bold text-kq-white">
          Verses you found
        </h2>
        <ul className="mt-4 space-y-3">
          {game.matched.map((id) => {
            const p = pairs.get(id);
            return p ? (
              <li key={id} className="rounded-card bg-kq-cream p-5">
                <p className="font-brand font-bold text-kq-coral-700">{p.word}</p>
                <p className="mt-1 font-medium text-kq-navy">“{p.verse}”</p>
                <p className="mt-1 text-sm font-bold text-kq-blue-700">{p.reference} (KJV)</p>
              </li>
            ) : null;
          })}
        </ul>
      </section>
    </div>
  );
}
