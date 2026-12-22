"use client";

import { useRef, useState, type KeyboardEvent } from "react";

import { cn } from "@/lib/cn";
import { DrawCard } from "./draw-card";
import { MatchDemo } from "./match-demo";

const TABS = [
  { id: "match", label: "Kingdom Match" },
  { id: "draw", label: "Draw a card" },
] as const;

/** Accessible tabs (arrow keys move between tabs). Both panels stay mounted so game state survives. */
export function PlayTabs() {
  const [active, setActive] = useState<(typeof TABS)[number]["id"]>("match");
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKey = (e: KeyboardEvent, i: number) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const next = (i + (e.key === "ArrowRight" ? 1 : -1) + TABS.length) % TABS.length;
    setActive(TABS[next]!.id);
    refs.current[next]?.focus();
  };

  return (
    <div>
      <div role="tablist" aria-label="Free games" className="inline-flex gap-1 rounded-pill bg-kq-navy p-1.5">
        {TABS.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={active === t.id}
            aria-controls={`panel-${t.id}`}
            tabIndex={active === t.id ? 0 : -1}
            onClick={() => setActive(t.id)}
            onKeyDown={(e) => onKey(e, i)}
            className={cn(
              "min-h-11 rounded-pill px-5 font-brand text-sm font-semibold transition-colors sm:text-base",
              active === t.id ? "bg-kq-blue text-kq-navy" : "text-kq-sky hover:text-kq-white",
            )}
          >
            {t.label}
          </button>
        ))}
      </div>
      {TABS.map((t) => (
        <div
          key={t.id}
          role="tabpanel"
          id={`panel-${t.id}`}
          aria-labelledby={`tab-${t.id}`}
          hidden={active !== t.id}
          className="mt-8"
        >
          {t.id === "match" ? <MatchDemo /> : <DrawCard />}
        </div>
      ))}
    </div>
  );
}
