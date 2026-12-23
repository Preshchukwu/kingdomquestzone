"use client";

import { ArrowRight, Check, Clock, Users } from "lucide-react";
import { useId, useState, type CSSProperties } from "react";

import { ButtonLink } from "@/components/ui/button";
import {
  AGE_GROUP_LABELS,
  formatDuration,
  GUESTS,
  PLANNER_GAMES,
  suggestedMinutes,
  type AgeGroup,
} from "@/content/party-planner";
import { cn } from "@/lib/cn";

const AGE_GROUPS = Object.keys(AGE_GROUP_LABELS) as AgeGroup[];

/** Playgrid-style "what fits" planner (design-system §9.6). Hands its choices to /events. */
export function PartyPlanner() {
  const [guests, setGuests] = useState<number>(GUESTS.initial);
  const [age, setAge] = useState<AgeGroup>("mixed");
  const sliderId = useId();
  const fill = ((guests - GUESTS.min) / (GUESTS.max - GUESTS.min)) * 100;
  const minutes = suggestedMinutes(guests);
  const href = `/events?guests=${guests}&ageGroup=${age}#request`;

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:gap-12">
      {/* Controls */}
      <div className="rounded-panel bg-kq-white p-6 shadow-chunk sm:p-8">
        <div className="flex items-end justify-between gap-4">
          <label htmlFor={sliderId} className="font-brand text-h3 font-semibold text-kq-navy">
            How many guests?
          </label>
          <output
            htmlFor={sliderId}
            className="font-poster text-5xl leading-none text-kq-coral tabular-nums"
            aria-live="polite"
          >
            {guests}
            {guests === GUESTS.max ? "+" : ""}
          </output>
        </div>
        <input
          id={sliderId}
          type="range"
          min={GUESTS.min}
          max={GUESTS.max}
          value={guests}
          onChange={(e) => setGuests(Number(e.target.value))}
          className="kq-range mt-5"
          style={{ "--fill": `${fill}%` } as CSSProperties}
          aria-valuetext={`${guests} guests`}
        />
        <div className="mt-1 flex justify-between font-brand text-xs font-semibold text-kq-navy/60">
          <span>{GUESTS.min}</span>
          <span>{GUESTS.max}+</span>
        </div>

        <fieldset className="mt-8">
          <legend className="font-brand text-h3 font-semibold text-kq-navy">Who&apos;s coming?</legend>
          <div className="mt-4 flex flex-wrap gap-2.5">
            {AGE_GROUPS.map((g) => (
              <label
                key={g}
                className={cn(
                  "flex min-h-11 cursor-pointer items-center gap-2 rounded-pill border-2 px-4 font-brand text-sm font-semibold transition-colors",
                  "has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-kq-sun",
                  age === g
                    ? "border-kq-navy bg-kq-navy text-kq-white"
                    : "border-kq-navy/20 bg-kq-cream text-kq-navy hover:border-kq-navy",
                )}
              >
                <input
                  type="radio"
                  name="age-group"
                  value={g}
                  checked={age === g}
                  onChange={() => setAge(g)}
                  className="sr-only"
                />
                {age === g ? <Check className="size-4" aria-hidden /> : null}
                {AGE_GROUP_LABELS[g]}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      {/* Live result */}
      <div className="flex flex-col rounded-panel bg-kq-navy p-6 text-kq-cream sm:p-8">
        <p className="font-brand text-eyebrow font-semibold text-kq-sun uppercase">Your party plan</p>
        <ul className="mt-5 divide-y divide-kq-cream/10" aria-live="polite">
          {PLANNER_GAMES.map((game) => {
            const fit = game.fit(guests);
            return (
              <li key={game.key} className="flex items-center gap-4 py-3.5">
                <span
                  className={cn(
                    "shrink-0 rounded-pill px-3 py-1 font-brand text-xs font-bold uppercase",
                    fit.status === "fits" ? "bg-kq-mint text-kq-navy" : "bg-kq-sun text-kq-navy",
                  )}
                >
                  {fit.status === "fits" ? "Fits" : "Teams"}
                </span>
                <div className="min-w-0">
                  <p className="font-brand font-semibold text-kq-white">{game.name}</p>
                  <p className="text-small text-kq-cream/70">{fit.note}</p>
                </div>
              </li>
            );
          })}
        </ul>
        <div className="mt-6 grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-kq-navy-900 p-4">
            <p className="flex items-center gap-2 font-brand text-xs font-semibold text-kq-sky uppercase">
              <Clock className="size-4" aria-hidden /> Suggested time
            </p>
            <p className="mt-1 font-poster text-3xl text-kq-white">{formatDuration(minutes)}</p>
          </div>
          <div className="rounded-2xl bg-kq-navy-900 p-4">
            <p className="flex items-center gap-2 font-brand text-xs font-semibold text-kq-sky uppercase">
              <Users className="size-4" aria-hidden /> Crowd
            </p>
            <p className="mt-1 font-poster text-3xl text-kq-white">{AGE_GROUP_LABELS[age]}</p>
          </div>
        </div>
        <div className="mt-8">
          <ButtonLink href={href} variant="buy" size="lg" icon={<ArrowRight className="size-5" />}>
            Request this party
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}
