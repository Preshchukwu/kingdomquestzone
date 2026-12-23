"use client";

import { RotateCcw } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useStore } from "zustand";

import { burstConfetti } from "@/components/motion/confetti";
import { ButtonLink } from "@/components/ui/button";
import { MatchCardBack, MatchCardFace } from "@/components/ui/match-card";
import { MATCH_SAMPLE_PAIRS } from "@/content/kingdom-match-sample";
import { elapsedMs, formatClock, isFaceUp, isPendingMiss, isWon } from "@/games/kingdom-match/engine";
import { createMatchStore } from "@/games/kingdom-match/store";
import { cn } from "@/lib/cn";

const COLS = 4;
const PAIRS = new Map(MATCH_SAMPLE_PAIRS.map((p) => [p.id, p]));
const MISS_DELAY_MS = 900;
/** One free game per browser: set when the demo is won (owner decision: play once, then buy). */
const DEMO_DONE_KEY = "kq:match-demo-done:v1";

function demoDone(): boolean {
  try {
    return window.localStorage.getItem(DEMO_DONE_KEY) === "1";
  } catch {
    return false; // storage blocked (private mode): just let them play
  }
}

function markDemoDone() {
  try {
    window.localStorage.setItem(DEMO_DONE_KEY, "1");
  } catch {
    // storage blocked: nothing to remember
  }
}

function HudTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-kq-navy px-4 py-2.5 text-center shadow-[0_4px_0_0_var(--color-kq-blue-700)]">
      <p className="font-brand text-[0.7rem] font-semibold tracking-[0.16em] text-kq-sky uppercase">{label}</p>
      <p className="font-poster text-2xl leading-tight text-kq-white tabular-nums">{value}</p>
    </div>
  );
}

/** Kingdom Match demo: 6 sample pairs, solo, moves + timer (design-system §9.5, accessibility §11). */
export function MatchDemo() {
  const [store] = useState(() => createMatchStore(MATCH_SAMPLE_PAIRS.map((p) => p.id)));
  const s = useStore(store);
  const boardRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [focusIdx, setFocusIdx] = useState(0);
  const [now, setNow] = useState(0);
  const [announce, setAnnounce] = useState("");
  // Already played on this device: show the finished board and the buy prompt instead of a new game.
  const [locked, setLocked] = useState(false);
  const won = isWon(s);
  const pendingMiss = isPendingMiss(s);

  // Shuffle on mount (never during render: Math.random would break prerendering and hydration).
  // Reading storage here too keeps server and first client render identical.
  useEffect(() => {
    store.getState().reset();
    if (demoDone()) {
      store.setState({ matched: MATCH_SAMPLE_PAIRS.map((p) => p.id) });
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-off read of browser storage on mount
      setLocked(true);
    }
  }, [store]);

  // A miss stays visible briefly, then flips back.
  useEffect(() => {
    if (!pendingMiss) return;
    const t = setTimeout(() => store.getState().resolveMiss(), MISS_DELAY_MS);
    return () => clearTimeout(t);
  }, [pendingMiss, store]);

  // Clock.
  useEffect(() => {
    if (s.startedAt === null || s.finishedAt !== null) return;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [s.startedAt, s.finishedAt]);

  // Announce the result of a flip (and celebrate a win) from the event handler, not an effect.
  const handleFlip = (i: number) => {
    if (locked) return;
    const before = store.getState();
    before.flip(i);
    const after = store.getState();
    if (after === before) return;
    if (isWon(after)) {
      markDemoDone();
      setAnnounce(`You found all ${MATCH_SAMPLE_PAIRS.length} pairs in ${after.moves} moves.`);
      if (boardRef.current) burstConfetti(boardRef.current);
    } else if (after.matched.length > before.matched.length && after.lastMatch) {
      const pair = PAIRS.get(after.lastMatch);
      if (pair) setAnnounce(`Match! ${pair.word}. ${pair.reference}: ${pair.verse}`);
    } else if (isPendingMiss(after)) {
      setAnnounce("No match. Try again.");
    }
  };

  const elapsed = formatClock(Math.max(0, elapsedMs(s, Math.max(now, s.startedAt ?? 0))));
  const lastPair = s.lastMatch ? PAIRS.get(s.lastMatch) : undefined;

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const delta = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: COLS, ArrowUp: -COLS }[e.key];
    if (delta === undefined) return;
    e.preventDefault();
    const next = Math.min(s.cards.length - 1, Math.max(0, focusIdx + delta));
    setFocusIdx(next);
    cardRefs.current[next]?.focus();
  };

  const restart = () => {
    store.getState().reset();
    setNow(0);
    setAnnounce("New game. Cards shuffled.");
  };

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-12">
      <div>
        <div className="mb-5 grid grid-cols-3 gap-3 sm:max-w-md">
          <HudTile label="Moves" value={String(s.moves)} />
          <HudTile label="Time" value={elapsed} />
          <HudTile label="Pairs" value={`${s.matched.length}/${MATCH_SAMPLE_PAIRS.length}`} />
        </div>

        <div
          ref={boardRef}
          role="group"
          aria-label="Kingdom Match board. Use arrow keys to move, Enter or Space to flip."
          onKeyDown={onKeyDown}
          className="grid max-w-[34rem] grid-cols-4 gap-2.5 sm:gap-4"
        >
          {s.cards.map((card, i) => {
            const pair = PAIRS.get(card.pairId)!;
            const up = isFaceUp(s, i);
            const matched = s.matched.includes(card.pairId);
            const missing = pendingMiss && s.open.includes(i);
            return (
              <button
                key={card.key}
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
                type="button"
                tabIndex={i === focusIdx ? 0 : -1}
                onFocus={() => setFocusIdx(i)}
                onClick={() => handleFlip(i)}
                aria-label={`Card ${i + 1}, ${up ? `${pair.word}${matched ? ", matched" : ""}` : "face down"}`}
                aria-disabled={matched || undefined}
                className={cn(
                  "kq-flip aspect-[5/7] rounded-[10px] transition-transform duration-200",
                  !up && "hover:-translate-y-1 hover:rotate-1",
                  matched && "scale-[0.97]",
                  missing && "animate-[kq-shake_0.4s_ease-in-out]",
                )}
                data-up={up}
              >
                <span className="kq-flip-inner block">
                  <span className="kq-flip-face kq-flip-back block">
                    <MatchCardBack />
                  </span>
                  <span className="kq-flip-face kq-flip-front block">
                    <MatchCardFace
                      word={pair.word}
                      pattern={pair.pattern}
                      palette={pair.palette}
                      className={cn(matched && "shadow-[0_0_0_3px_var(--color-kq-sun)]")}
                    />
                  </span>
                </span>
              </button>
            );
          })}
        </div>
        <p className="sr-only" aria-live="polite">
          {announce}
        </p>
      </div>

      <aside className="rounded-panel bg-kq-navy p-6 sm:p-8" aria-label="Verse revealed">
        {locked ? (
          <div>
            <p className="font-brand text-eyebrow font-semibold text-kq-sun uppercase">Free game played</p>
            <p className="mt-2 font-brand text-h3 font-bold text-kq-white">You&apos;ve had your free round!</p>
            <p className="mt-3 text-body font-medium text-kq-cream/80">
              Ready for more? The full Kingdom Match has more verses, bigger boards and multiplayer scoring.
            </p>
            <div className="mt-6">
              <ButtonLink href="/shop/kingdom-match-digital" variant="buy">
                Get the full game
              </ButtonLink>
            </div>
          </div>
        ) : won ? (
          <div>
            <p className="font-brand text-eyebrow font-semibold text-kq-sun uppercase">Well done!</p>
            <p className="mt-2 font-brand text-h3 font-bold text-kq-white">
              All {MATCH_SAMPLE_PAIRS.length} pairs in {s.moves} moves · {elapsed}
            </p>
            <p className="mt-3 text-body font-medium text-kq-cream/80">
              That was your free round. The full Kingdom Match has more verses, bigger boards and multiplayer scoring.
            </p>
            <div className="mt-6">
              <ButtonLink href="/shop/kingdom-match-digital" variant="buy">
                Get the full game
              </ButtonLink>
            </div>
          </div>
        ) : lastPair ? (
          <div key={lastPair.id} className="animate-[kq-rise_0.5s_var(--ease-enter)]">
            <p className="font-brand text-eyebrow font-semibold text-kq-sun uppercase">Match! {lastPair.word}</p>
            <blockquote className="mt-3 font-brand text-h3 leading-snug font-medium text-kq-white">
              “{lastPair.verse}”
            </blockquote>
            <p className="mt-3 font-brand text-small font-semibold text-kq-sky">{lastPair.reference} (KJV)</p>
          </div>
        ) : (
          <div>
            <p className="font-brand text-eyebrow font-semibold text-kq-sun uppercase">How to play</p>
            <p className="mt-3 font-brand text-h3 font-semibold text-kq-white">Flip two cards. Find the pairs.</p>
            <p className="mt-3 text-body font-medium text-kq-cream/80">
              Every match reveals a verse. Beat your moves and your time!
            </p>
          </div>
        )}
        {!won && !locked && (
          <button
            type="button"
            onClick={restart}
            className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-pill px-2 font-brand text-sm font-semibold text-kq-sky hover:text-kq-white"
          >
            <RotateCcw className="size-4" aria-hidden /> Shuffle & restart
          </button>
        )}
      </aside>
    </div>
  );
}
