"use client";

import { RotateCcw, Settings2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useStore } from "zustand";

import { DIFFICULTIES, MATCH_DECK } from "@/content/kingdom-match-deck";
import { elapsedMs, formatClock, isPendingMiss } from "@/games/kingdom-match/engine";
import { createGameStore } from "@/games/kingdom-match/game-store";
import { cn } from "@/lib/cn";
import { GameBackLink } from "../shared/back-link";
import { GameHud, VersePanel } from "./game-hud";
import { MatchBoard } from "./match-board";
import { ResultsScreen } from "./results-screen";
import { SetupScreen } from "./setup-screen";

const PAIRS = new Map(MATCH_DECK.map((p) => [p.id, p]));
const MISS_DELAY_MS = 900;

/** Full Kingdom Match (AGENTS.md §1): solo with moves + timer, or 2–4 players taking turns. */
export function KingdomMatchGame() {
  const [store] = useState(createGameStore);
  const s = useStore(store);
  const { game, phase, settings } = s;
  const [now, setNow] = useState(0);
  const [announce, setAnnounce] = useState("");
  const [hiddenVerse, setHiddenVerse] = useState<string | null>(null);
  const pendingMiss = isPendingMiss(game);
  const multi = game.players.length > 1;

  // Saved settings + best scores live in this browser.
  useEffect(() => store.getState().loadSaved(), [store]);

  // A miss stays visible briefly, then flips back and (multiplayer) passes the turn.
  useEffect(() => {
    if (!pendingMiss) return;
    const t = setTimeout(() => {
      store.getState().resolveMiss();
      const g = store.getState().game;
      setAnnounce(g.players.length > 1 ? `No match. ${g.players[g.turn]}'s turn.` : "No match. Try again.");
    }, MISS_DELAY_MS);
    return () => clearTimeout(t);
  }, [pendingMiss, store]);

  // Clock (solo shows it; it also times multiplayer games).
  useEffect(() => {
    if (phase !== "playing" || game.startedAt === null) return;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [phase, game.startedAt]);

  const start = () => {
    store.getState().start();
    setNow(0);
    setHiddenVerse(null);
    const g = store.getState().game;
    setAnnounce(g.players.length > 1 ? `New game. ${g.players[0]} goes first.` : "New game. Cards shuffled.");
    window.scrollTo({ top: 0 });
  };

  const handleFlip = (i: number) => {
    const before = store.getState().game;
    store.getState().flip(i);
    const after = store.getState().game;
    if (after === before) return;
    // Phones: the verse banner gets out of the way as soon as you flip again.
    if (after.lastMatch === before.lastMatch && after.lastMatch) setHiddenVerse(after.lastMatch);
    if (after.matched.length > before.matched.length && after.lastMatch) {
      const pair = PAIRS.get(after.lastMatch);
      const who = after.players.length > 1 ? `${after.players[after.turn]} scores! ` : "";
      if (pair && after.finishedAt === null) {
        setAnnounce(`Match! ${who}${pair.word}.${settings.showVerses ? ` ${pair.reference}: ${pair.verse}` : ""}`);
      }
    }
  };

  const leave = (to: () => void) => () => {
    const inProgress = phase === "playing" && game.moves > 0;
    if (!inProgress || window.confirm("Leave this game? Your progress will be lost.")) to();
  };

  const clock = formatClock(Math.max(0, elapsedMs(game, Math.max(now, game.startedAt ?? 0))));
  const lastPair = game.lastMatch ? PAIRS.get(game.lastMatch) : undefined;
  // On phones the verse is a banner over the board, hidden once dismissed or after the next flip.
  const verseHiddenOnPhones = !lastPair || lastPair.id === hiddenVerse;
  const level = DIFFICULTIES[settings.difficulty];

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 flex items-center gap-2 bg-kq-navy-900/90 px-3 py-2 backdrop-blur sm:px-6">
        <GameBackLink
          fallback="/games/kingdom-match"
          confirmLeave={() =>
            !(phase === "playing" && game.moves > 0) || window.confirm("Leave this game? Your progress will be lost.")
          }
        />
        <p className="mr-auto font-brand font-bold text-kq-white sm:text-lg">
          Kingdom Match
          {phase === "playing" ? (
            <span className="ml-2 text-sm font-semibold text-kq-cream/60">{level.label}</span>
          ) : null}
        </p>
        {phase === "playing" ? (
          <>
            <button
              type="button"
              onClick={leave(start)}
              className="flex min-h-11 items-center gap-2 rounded-pill px-3 font-brand text-sm font-semibold text-kq-cream hover:bg-kq-white/10"
            >
              <RotateCcw className="size-4" aria-hidden /> <span className="hidden sm:inline">Restart</span>
              <span className="sr-only sm:hidden">Restart</span>
            </button>
            <button
              type="button"
              onClick={leave(() => store.getState().toSetup())}
              className="flex min-h-11 items-center gap-2 rounded-pill px-3 font-brand text-sm font-semibold text-kq-cream hover:bg-kq-white/10"
            >
              <Settings2 className="size-4" aria-hidden /> <span className="hidden sm:inline">Settings</span>
              <span className="sr-only sm:hidden">Settings</span>
            </button>
          </>
        ) : null}
      </header>

      <div className="flex flex-1 flex-col px-3 pt-4 pb-8 sm:px-6 sm:pt-6">
        {phase === "setup" ? (
          <SetupScreen settings={settings} best={s.best} onChange={s.setSettings} onStart={start} />
        ) : phase === "finished" ? (
          <ResultsScreen
            game={game}
            pairs={PAIRS}
            newBest={s.newBest}
            onReplay={start}
            onSettings={() => store.getState().toSetup()}
          />
        ) : (
          <div
            className={cn(
              "mx-auto grid w-full max-w-[90rem] flex-1 content-start gap-5 lg:grid-cols-[1fr_22rem] lg:items-start lg:gap-8",
              // Height the board must leave for everything else (header, scores, padding), so the whole grid fits
              // on screen. From lg up the scores sit beside the board, so it can use almost the full height.
              multi ? "[--board-chrome:14rem]" : "[--board-chrome:13rem]",
              "lg:[--board-chrome:6.5rem]",
            )}
          >
            <div className={verseHiddenOnPhones ? undefined : "max-lg:pb-44"}>
              <h1 className="sr-only">Kingdom Match, {level.label}</h1>
              <div className="lg:hidden">
                <GameHud game={game} clock={clock} />
              </div>
              <MatchBoard
                game={game}
                pairs={PAIRS}
                cols={level.cols}
                colsWide={level.colsWide}
                onFlip={handleFlip}
                className="mt-4 sm:mt-5 lg:mt-0"
              />
            </div>
            <div className="space-y-5">
              <div className="hidden lg:block">
                <GameHud game={game} clock={clock} />
              </div>
              {settings.showVerses ? (
                <VersePanel
                  pair={lastPair}
                  hiddenOnPhones={verseHiddenOnPhones}
                  onDismiss={() => setHiddenVerse(lastPair?.id ?? null)}
                />
              ) : null}
            </div>
          </div>
        )}
        <p className="sr-only" aria-live="polite">
          {announce}
        </p>
      </div>
    </div>
  );
}
