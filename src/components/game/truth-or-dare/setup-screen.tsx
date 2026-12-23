"use client";

import { Play, Plus, Smartphone, Tv, X } from "lucide-react";
import { useId, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { TOD_MAX_PLAYERS } from "@/content/truth-or-dare-deck";
import type { TodSettings } from "@/games/truth-or-dare/store";
import { cn } from "@/lib/cn";

function Choice({
  checked,
  onChange,
  name,
  children,
}: {
  checked: boolean;
  onChange: () => void;
  name: string;
  children: ReactNode;
}) {
  return (
    <label
      className={cn(
        "flex cursor-pointer items-center gap-3 rounded-card border-2 p-4 transition-colors",
        "has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-kq-sun",
        checked ? "border-kq-blue bg-kq-blue/15" : "border-kq-cream/15 bg-kq-navy hover:border-kq-cream/40",
      )}
    >
      <input type="radio" name={name} checked={checked} onChange={onChange} className="sr-only" />
      {children}
    </label>
  );
}

export function TodSetupScreen({
  settings,
  onChange,
  onStart,
}: {
  settings: TodSettings;
  onChange: (patch: Partial<TodSettings>) => void;
  onStart: () => void;
}) {
  const id = useId();
  const players = settings.players;
  const setName = (i: number, v: string) => onChange({ players: players.map((p, j) => (j === i ? v : p)) });

  return (
    <form
      className="mx-auto w-full max-w-2xl space-y-8"
      onSubmit={(e) => {
        e.preventDefault();
        onStart();
      }}
    >
      <div className="text-center">
        <h1 className="font-brand text-h1 font-bold text-kq-white">
          Truth <span className="text-kq-blue">or</span> Dare
        </h1>
        <p className="mt-2 font-brand text-lg font-semibold text-kq-sun uppercase tracking-[0.14em]">Spirit Quest</p>
        <p className="mt-3 text-lead font-medium text-kq-cream/75">
          Honest questions. Holy laughter. Zero awkwardness.
        </p>
      </div>

      <fieldset>
        <legend className="font-brand text-lg font-bold text-kq-white">Who&apos;s playing?</legend>
        <p className="mt-1 text-sm text-kq-cream/65">
          Add names to keep track of turns, or leave them empty and just pass the phone round.
        </p>
        <ol className="mt-4 grid gap-3 sm:grid-cols-2">
          {players.map((name, i) => (
            <li key={i} className="flex items-center gap-2">
              <label htmlFor={`${id}-p${i}`} className="sr-only">
                Player {i + 1} name
              </label>
              <span
                aria-hidden
                className="grid size-9 shrink-0 place-items-center rounded-full bg-kq-coral font-brand text-sm font-bold text-kq-ink"
              >
                {i + 1}
              </span>
              <input
                id={`${id}-p${i}`}
                value={name}
                onChange={(e) => setName(i, e.target.value)}
                placeholder={`Player ${i + 1}`}
                maxLength={20}
                autoComplete="off"
                className="min-h-12 w-full rounded-xl border-2 border-kq-cream/20 bg-kq-navy px-4 text-kq-white placeholder:text-kq-cream/40 focus-visible:border-kq-blue focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-kq-sun"
              />
              {players.length > 1 ? (
                <button
                  type="button"
                  onClick={() => onChange({ players: players.filter((_, j) => j !== i) })}
                  aria-label={`Remove player ${i + 1}`}
                  className="grid size-11 shrink-0 place-items-center rounded-full text-kq-cream/70 hover:bg-kq-white/10 hover:text-kq-white"
                >
                  <X className="size-5" aria-hidden />
                </button>
              ) : null}
            </li>
          ))}
        </ol>
        {players.length < TOD_MAX_PLAYERS ? (
          <button
            type="button"
            onClick={() => onChange({ players: [...players, ""] })}
            className="mt-3 flex min-h-11 items-center gap-2 rounded-pill px-3 font-brand font-semibold text-kq-sky hover:bg-kq-white/10"
          >
            <Plus className="size-5" aria-hidden /> Add a player
          </button>
        ) : null}
      </fieldset>

      <fieldset>
        <legend className="mb-3 font-brand text-lg font-bold text-kq-white">How are you playing?</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          <Choice
            name={`${id}-display`}
            checked={settings.display === "phone"}
            onChange={() => onChange({ display: "phone" })}
          >
            <Smartphone className="size-6 shrink-0 text-kq-sky" aria-hidden />
            <span>
              <span className="block font-brand font-bold text-kq-white">Pass the phone</span>
              <span className="block text-sm text-kq-cream/65">One phone goes round the circle</span>
            </span>
          </Choice>
          <Choice
            name={`${id}-display`}
            checked={settings.display === "tv"}
            onChange={() => onChange({ display: "tv" })}
          >
            <Tv className="size-6 shrink-0 text-kq-sky" aria-hidden />
            <span>
              <span className="block font-brand font-bold text-kq-white">TV screen</span>
              <span className="block text-sm text-kq-cream/65">Big cards everyone can see</span>
            </span>
          </Choice>
        </div>
      </fieldset>

      <Button type="submit" variant="buy" size="lg" className="w-full" icon={<Play className="size-5" />}>
        Shuffle &amp; start
      </Button>
    </form>
  );
}
