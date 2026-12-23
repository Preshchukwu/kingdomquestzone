"use client";

import { Play, Plus, Trophy, User, Users, X } from "lucide-react";
import { useId, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { DIFFICULTIES, MAX_PLAYERS, type Difficulty } from "@/content/kingdom-match-deck";
import { formatClock, type BestScore } from "@/games/kingdom-match/engine";
import type { GameSettings } from "@/games/kingdom-match/game-store";
import { cn } from "@/lib/cn";

const LEVELS = Object.keys(DIFFICULTIES) as Difficulty[];

function Choice({
  name,
  checked,
  onChange,
  children,
  className,
}: {
  name: string;
  checked: boolean;
  onChange: () => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label
      className={cn(
        "relative flex cursor-pointer rounded-card border-2 p-4 transition-colors",
        "has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-kq-sun",
        checked ? "border-kq-blue bg-kq-blue/15" : "border-kq-cream/15 bg-kq-navy hover:border-kq-cream/40",
        className,
      )}
    >
      <input type="radio" name={name} checked={checked} onChange={onChange} className="sr-only" />
      {children}
    </label>
  );
}

/** Before the game: mode, players, board size, verse reveal. */
export function SetupScreen({
  settings,
  best,
  onChange,
  onStart,
}: {
  settings: GameSettings;
  best: Partial<Record<Difficulty, BestScore>>;
  onChange: (patch: Partial<GameSettings>) => void;
  onStart: () => void;
}) {
  const id = useId();
  const multi = settings.players.length > 1;
  const setPlayer = (i: number, name: string) =>
    onChange({ players: settings.players.map((p, j) => (j === i ? name : p)) });

  return (
    <form
      className="mx-auto w-full max-w-2xl space-y-8"
      onSubmit={(e) => {
        e.preventDefault();
        onStart();
      }}
    >
      <div className="text-center">
        <h1 className="font-brand text-h1 font-bold text-kq-white">Kingdom Match</h1>
        <p className="mt-2 text-lead font-medium text-kq-cream/75">Flip two. Find the pair. Remember the Word.</p>
      </div>

      <fieldset>
        <legend className="mb-3 font-brand text-lg font-bold text-kq-white">Who&apos;s playing?</legend>
        <div className="grid grid-cols-2 gap-3">
          <Choice
            name={`${id}-mode`}
            checked={!multi}
            onChange={() => onChange({ players: [settings.players[0] ?? "You"] })}
          >
            <span className="flex items-center gap-3">
              <User className="size-6 text-kq-sky" aria-hidden />
              <span>
                <span className="block font-brand font-bold text-kq-white">Solo</span>
                <span className="block text-sm text-kq-cream/65">Beat your moves &amp; time</span>
              </span>
            </span>
          </Choice>
          <Choice
            name={`${id}-mode`}
            checked={multi}
            onChange={() => onChange({ players: multi ? settings.players : ["", ""] })}
          >
            <span className="flex items-center gap-3">
              <Users className="size-6 text-kq-sky" aria-hidden />
              <span>
                <span className="block font-brand font-bold text-kq-white">With friends</span>
                <span className="block text-sm text-kq-cream/65">2–4 players, take turns</span>
              </span>
            </span>
          </Choice>
        </div>

        {multi ? (
          <div className="mt-5 space-y-3">
            {settings.players.map((name, i) => (
              <div key={i} className="flex items-center gap-3">
                <label htmlFor={`${id}-p${i}`} className="sr-only">
                  Player {i + 1} name
                </label>
                <span
                  aria-hidden
                  className="grid size-10 shrink-0 place-items-center rounded-full bg-kq-blue font-brand font-bold text-kq-navy"
                >
                  {i + 1}
                </span>
                <input
                  id={`${id}-p${i}`}
                  value={name}
                  onChange={(e) => setPlayer(i, e.target.value)}
                  placeholder={`Player ${i + 1}`}
                  maxLength={20}
                  autoComplete="off"
                  className="min-h-12 w-full rounded-xl border-2 border-kq-cream/20 bg-kq-navy px-4 text-kq-white placeholder:text-kq-cream/40 focus-visible:border-kq-blue focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-kq-sun"
                />
                {settings.players.length > 2 ? (
                  <button
                    type="button"
                    onClick={() => onChange({ players: settings.players.filter((_, j) => j !== i) })}
                    aria-label={`Remove player ${i + 1}`}
                    className="grid size-11 shrink-0 place-items-center rounded-full text-kq-cream/70 hover:bg-kq-white/10 hover:text-kq-white"
                  >
                    <X className="size-5" aria-hidden />
                  </button>
                ) : null}
              </div>
            ))}
            {settings.players.length < MAX_PLAYERS ? (
              <button
                type="button"
                onClick={() => onChange({ players: [...settings.players, ""] })}
                className="flex min-h-11 items-center gap-2 rounded-pill px-3 font-brand font-semibold text-kq-sky hover:bg-kq-white/10"
              >
                <Plus className="size-5" aria-hidden /> Add a player
              </button>
            ) : null}
          </div>
        ) : null}
      </fieldset>

      <fieldset>
        <legend className="mb-3 font-brand text-lg font-bold text-kq-white">Board size</legend>
        <div className="grid gap-3 sm:grid-cols-3">
          {LEVELS.map((lv) => {
            const d = DIFFICULTIES[lv];
            const record = best[lv];
            return (
              <Choice
                key={lv}
                name={`${id}-level`}
                checked={settings.difficulty === lv}
                onChange={() => onChange({ difficulty: lv })}
              >
                <span className="block w-full">
                  <span className="block font-brand text-lg font-bold text-kq-white">{d.label}</span>
                  <span className="block text-sm text-kq-cream/65">{d.blurb}</span>
                  {!multi && record ? (
                    <span className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-kq-sun">
                      <Trophy className="size-3.5" aria-hidden /> Best: {record.moves} moves · {formatClock(record.ms)}
                    </span>
                  ) : null}
                </span>
              </Choice>
            );
          })}
        </div>
      </fieldset>

      <label className="flex cursor-pointer items-center justify-between gap-4 rounded-card bg-kq-navy p-4 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-kq-sun">
        <span>
          <span className="block font-brand font-bold text-kq-white">Show the verse for each pair</span>
          <span className="block text-sm text-kq-cream/65">Read the Scripture as you find each match.</span>
        </span>
        <input
          type="checkbox"
          role="switch"
          checked={settings.showVerses}
          onChange={(e) => onChange({ showVerses: e.target.checked })}
          className="peer sr-only"
        />
        <span
          aria-hidden
          className="relative h-8 w-14 shrink-0 rounded-full bg-kq-cream/25 transition-colors peer-checked:bg-kq-blue after:absolute after:top-1 after:left-1 after:size-6 after:rounded-full after:bg-kq-white after:transition-transform peer-checked:after:translate-x-6 motion-reduce:after:transition-none"
        />
      </label>

      <Button type="submit" variant="buy" size="lg" className="w-full" icon={<Play className="size-5" />}>
        Start game
      </Button>
    </form>
  );
}
