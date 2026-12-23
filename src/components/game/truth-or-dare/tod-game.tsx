"use client";

import { Eye, Maximize, Minimize, PartyPopper, RotateCcw, Settings2, Smartphone, Tv, UsersRound } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useStore } from "zustand";

import { Button } from "@/components/ui/button";
import { KqCard } from "@/components/ui/kq-card";
import type { TodCard, TodCardType } from "@/games/truth-or-dare/engine";
import { createTodStore } from "@/games/truth-or-dare/store";
import { cn } from "@/lib/cn";
import { GameBackLink } from "../shared/back-link";
import { DeckStack, FlipCard } from "./flip-card";
import { TodSetupScreen } from "./setup-screen";

const TYPE_NAME: Record<TodCardType, string> = {
  truth: "Truth",
  dare: "Dare",
  trivia: "Trivia",
  grace: "Grace",
  judgement: "Judgement Day",
};

/** Soft glow behind the table, tinted by the card in play. */
const GLOW: Record<TodCardType | "none", string> = {
  none: "rgb(0_163_255/0.18)",
  truth: "rgb(0_163_255/0.3)",
  dare: "rgb(240_100_63/0.3)",
  trivia: "rgb(147_211_221/0.22)",
  grace: "rgb(0_163_255/0.32)",
  judgement: "rgb(245_197_24/0.26)",
};

function isTyping(el: EventTarget | null) {
  return el instanceof HTMLElement && el.closest("input, textarea, select, button, a, [role=dialog]") !== null;
}

/** Truth or Dare: Spirit Quest party mode: pass-the-phone or TV screen (AGENTS.md §1). */
export function TruthOrDareGame() {
  const [store] = useState(createTodStore);
  const { started, settings, game, ...act } = useStore(store);
  const [announce, setAnnounce] = useState("");
  const [fullscreen, setFullscreen] = useState(false);
  const tv = settings.display === "tv";
  const names = game.players;
  const who = (i: number) => names[i] ?? "";
  const named = names.length > 0;
  const nextName = named ? who((game.turn + 1) % names.length) : "";
  const cur = game.current;

  useEffect(() => store.getState().loadSaved(), [store]);

  useEffect(() => {
    const onChange = () => setFullscreen(document.fullscreenElement !== null);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const describe = (card: TodCard, player: number, via: string) => {
    const name = named ? `${who(player)}: ` : "";
    const lead = via === "judgement" ? "Judgement Day hands over " : via === "grace" ? "Chosen with Grace: " : "";
    return `${lead}${name}${TYPE_NAME[card.type]}. ${card.text}`;
  };

  const run = (fn: () => void) => {
    fn();
    const g = store.getState().game;
    const c = g.current;
    if (g.phase === "finished") setAnnounce("That's the whole deck!");
    else if (g.phase === "ready")
      setAnnounce(named ? `${g.players[g.turn]}'s turn. Draw a card.` : "Next player, draw a card.");
    else if (c && g.phase === "grace") setAnnounce(`Grace! Look at the next ${g.options.length} cards and choose one.`);
    else if (c && g.phase === "judgement") setAnnounce("Judgement Day! Choose who gets the next card.");
    else if (c) setAnnounce(describe(c.card, c.player, c.via));
  };

  // Primary action for Space / Enter (and the TV remote-style keyboard): draw, or finish the turn.
  const primary = () => {
    if (game.phase === "ready") run(act.draw);
    else if (game.phase === "playing") run(act.finishTurn);
  };
  const primaryRef = useRef(primary);
  const revealRef = useRef(act.revealAnswer);
  useEffect(() => {
    primaryRef.current = primary;
    revealRef.current = act.revealAnswer;
  });
  useEffect(() => {
    if (!started) return;
    const onKey = (e: KeyboardEvent) => {
      if (isTyping(e.target) || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        primaryRef.current();
      } else if (e.key.toLowerCase() === "a") revealRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [started]);

  const start = () => {
    act.start();
    const g = store.getState().game;
    setAnnounce(
      g.players.length ? `Deck shuffled. ${g.players[0]} goes first.` : "Deck shuffled. Draw the first card.",
    );
  };

  const toggleFullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void document.documentElement.requestFullscreen?.().catch(() => undefined);
  };

  const cardSize = tv
    ? "w-[max(14rem,min(42vw,calc((100svh-9rem)*0.714)))]"
    : "w-[max(11rem,min(78vw,21rem,calc((100svh-20rem)*0.714)))]";
  const glow = GLOW[cur?.card.type ?? "none"];

  return (
    <div
      className="flex min-h-dvh flex-col transition-[background] duration-500"
      style={{
        background: `radial-gradient(60% 50% at 50% 40%, ${glow.replaceAll("_", " ")}, transparent 70%), var(--color-kq-navy-900)`,
      }}
    >
      <header className="sticky top-0 z-30 flex items-center gap-1 bg-kq-navy-900/85 px-3 py-2 backdrop-blur sm:gap-2 sm:px-6">
        <GameBackLink
          fallback="/games/truth-or-dare"
          confirmLeave={() =>
            !(started && game.played > 0 && game.phase !== "finished") ||
            window.confirm("Leave this game? Your progress will be lost.")
          }
        />
        <p className="mr-auto truncate font-brand font-bold text-kq-white sm:text-lg">
          Truth or Dare
          {started ? (
            <span className="ml-2 text-sm font-semibold text-kq-cream/60">{game.deck.length} cards left</span>
          ) : null}
        </p>
        {started ? (
          <>
            <button
              type="button"
              onClick={() => act.setSettings({ display: tv ? "phone" : "tv" })}
              aria-label={tv ? "Switch to phone view" : "Switch to TV view"}
              className="grid size-11 place-items-center rounded-full text-kq-cream hover:bg-kq-white/10"
            >
              {tv ? <Smartphone className="size-5" aria-hidden /> : <Tv className="size-5" aria-hidden />}
            </button>
            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={fullscreen ? "Exit full screen" : "Full screen"}
              className="hidden size-11 place-items-center rounded-full text-kq-cream hover:bg-kq-white/10 sm:grid"
            >
              {fullscreen ? <Minimize className="size-5" aria-hidden /> : <Maximize className="size-5" aria-hidden />}
            </button>
            <button
              type="button"
              onClick={() => {
                if (
                  game.played === 0 ||
                  game.phase === "finished" ||
                  window.confirm("Leave this game and change players?")
                )
                  act.toSetup();
              }}
              aria-label="Players and settings"
              className="grid size-11 place-items-center rounded-full text-kq-cream hover:bg-kq-white/10"
            >
              <Settings2 className="size-5" aria-hidden />
            </button>
          </>
        ) : null}
      </header>

      <div className="flex flex-1 flex-col px-4 pt-5 pb-8 sm:px-6">
        {!started ? (
          <TodSetupScreen settings={settings} onChange={act.setSettings} onStart={start} />
        ) : game.phase === "finished" ? (
          <div className="m-auto max-w-lg text-center">
            <PartyPopper className="mx-auto size-16 text-kq-sun" aria-hidden />
            <h1 className="mt-5 font-brand text-h1 font-bold text-kq-white">That&apos;s the whole deck!</h1>
            <p className="mt-3 text-lead font-medium text-kq-cream/80">
              {game.played} cards played. Thank God for a merry heart!
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Button variant="buy" size="lg" onClick={start} icon={<RotateCcw className="size-5" />}>
                Shuffle &amp; play again
              </Button>
              <Button
                variant="ghost"
                size="lg"
                onClick={act.toSetup}
                className="border-kq-sky text-kq-sky hover:bg-kq-sky hover:text-kq-navy"
                icon={<UsersRound className="size-5" />}
              >
                Change players
              </Button>
            </div>
          </div>
        ) : (
          <div
            className={cn(
              "mx-auto grid w-full max-w-[96rem] flex-1 items-center gap-6",
              tv ? "lg:grid-cols-[auto_minmax(20rem,30rem)] lg:gap-12" : "content-start justify-items-center",
            )}
          >
            <h1 className="sr-only">Truth or Dare: Spirit Quest</h1>

            {/* Turn banner (phone: above the card; TV: in the side panel) */}
            {!tv ? <TurnBanner game={game} named={named} who={who} className="text-center" /> : null}

            {/* The table */}
            <div className={cn("flex justify-center", tv && "lg:justify-end")}>
              {game.phase === "ready" ? (
                <button
                  type="button"
                  onClick={() => run(act.draw)}
                  className={cn(
                    "group rounded-card transition-transform hover:-translate-y-1 motion-reduce:transition-none",
                    cardSize,
                  )}
                  aria-label={`Draw a card. ${game.deck.length} left.`}
                >
                  <DeckStack left={game.deck.length} />
                </button>
              ) : game.phase === "grace" ? (
                <GraceChoices
                  game={game}
                  tv={tv}
                  onChoose={(i) => run(() => act.chooseGrace(i))}
                  onSkip={() => run(act.finishTurn)}
                />
              ) : cur ? (
                <div className={cardSize}>
                  <FlipCard key={cur.card.id} card={cur.card} />
                </div>
              ) : null}
            </div>

            {/* Actions + info */}
            <div className={cn("w-full max-w-md space-y-5", tv ? "lg:max-w-none" : "text-center")}>
              {tv ? <TurnBanner game={game} named={named} who={who} big /> : null}

              {game.phase === "ready" ? (
                <Button variant="buy" size="lg" onClick={() => run(act.draw)} className={cn(!tv && "w-full")}>
                  Draw a card
                </Button>
              ) : null}

              {game.phase === "judgement" ? (
                <JudgementPicker
                  names={names}
                  deckLeft={game.deck.length}
                  onGive={(p) => run(() => act.giveJudgement(p))}
                  onSkip={() => run(act.finishTurn)}
                  tv={tv}
                />
              ) : null}

              {game.phase === "playing" && cur ? (
                <>
                  {cur.card.type === "trivia" ? (
                    cur.card.answer ? (
                      cur.answerShown ? (
                        <p className="rounded-card bg-kq-cream p-4 text-left font-brand text-lg font-semibold text-kq-navy">
                          <span className="block text-eyebrow tracking-[0.18em] text-kq-coral-700 uppercase">
                            Answer
                          </span>
                          {cur.card.answer}
                        </p>
                      ) : (
                        <Button
                          variant="ghost"
                          size="lg"
                          onClick={act.revealAnswer}
                          className={cn(
                            "border-kq-sky text-kq-sky hover:bg-kq-sky hover:text-kq-navy",
                            !tv && "w-full",
                          )}
                          icon={<Eye className="size-5" />}
                        >
                          Reveal the answer
                        </Button>
                      )
                    ) : (
                      <p className="rounded-card bg-kq-navy p-4 font-medium text-kq-cream/85">
                        No single answer here: talk it through together!
                      </p>
                    )
                  ) : null}
                  <Button variant="buy" size="lg" onClick={() => run(act.finishTurn)} className={cn(!tv && "w-full")}>
                    {game.deck.length === 0 ? "Finish" : named ? `Done · ${nextName}'s turn` : "Done · next player"}
                  </Button>
                </>
              ) : null}

              {tv ? (
                <>
                  {named ? <PlayerList names={names} turn={game.turn} highlight={cur?.player} /> : null}
                  <p className="hidden text-sm text-kq-cream/55 lg:block">
                    Keyboard: <kbd className="rounded bg-kq-navy px-1.5 py-0.5">Space</kbd> draw / next ·{" "}
                    <kbd className="rounded bg-kq-navy px-1.5 py-0.5">A</kbd> reveal answer
                  </p>
                </>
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

function TurnBanner({
  game,
  named,
  who,
  big = false,
  className,
}: {
  game: ReturnType<ReturnType<typeof createTodStore>["getState"]>["game"];
  named: boolean;
  who: (i: number) => string;
  big?: boolean;
  className?: string;
}) {
  const cur = game.current;
  let eyebrow = "";
  let line = "";
  if (game.phase === "ready") {
    eyebrow = named ? "Next up" : "Your turn";
    line = named ? `${who(game.turn)}, draw a card!` : "Tap the deck to draw";
  } else if (cur && game.phase === "grace") {
    eyebrow = "Grace";
    line = named ? `${who(cur.player)}, choose any card` : "Choose any card";
  } else if (cur && game.phase === "judgement") {
    eyebrow = "Judgement Day";
    line = named ? `${who(cur.player)}, who gets the next card?` : "Who gets the next card?";
  } else if (cur) {
    eyebrow =
      cur.via === "judgement" ? "Judgement Day" : cur.via === "grace" ? "Chosen with Grace" : TYPE_NAME[cur.card.type];
    line = named
      ? cur.via === "judgement"
        ? `${who(cur.player)}, this one's yours!`
        : `${who(cur.player)}: ${TYPE_NAME[cur.card.type]}`
      : TYPE_NAME[cur.card.type];
  }
  return (
    <div className={className}>
      <p className="font-brand text-eyebrow font-semibold tracking-[0.18em] text-kq-sun uppercase">{eyebrow}</p>
      <p className={cn("mt-1 font-brand font-bold text-kq-white", big ? "text-h2" : "text-2xl")}>{line}</p>
    </div>
  );
}

function GraceChoices({
  game,
  tv,
  onChoose,
  onSkip,
}: {
  game: { options: readonly TodCard[] };
  tv: boolean;
  onChoose: (i: number) => void;
  onSkip: () => void;
}) {
  if (game.options.length === 0) {
    return (
      <div className="max-w-sm text-center">
        <p className="text-lead font-medium text-kq-cream/80">
          No cards left to choose from. Grace covers you this time!
        </p>
        <Button variant="buy" size="lg" onClick={onSkip} className="mt-6">
          Finish
        </Button>
      </div>
    );
  }
  return (
    <ul
      className={cn(
        "flex gap-3",
        tv
          ? "flex-wrap justify-center lg:flex-nowrap lg:justify-end"
          : "-mx-4 w-screen snap-x snap-mandatory overflow-x-auto px-4 pb-3 sm:mx-0 sm:w-auto sm:flex-wrap sm:justify-center",
      )}
      aria-label="Choose one card"
    >
      {game.options.map((card, i) => (
        <li key={card.id} className="shrink-0 snap-center">
          <button
            type="button"
            onClick={() => onChoose(i)}
            aria-label={`Play this ${TYPE_NAME[card.type]}: ${card.text}`}
            className={cn(
              "block rounded-card transition-transform hover:-translate-y-2 focus-visible:-translate-y-2 motion-reduce:transition-none",
              tv ? "w-[min(28vw,11rem)] lg:w-[min(10.5vw,13rem)]" : "w-40",
            )}
          >
            <KqCard variant={card.type} compact>
              {card.text}
            </KqCard>
          </button>
        </li>
      ))}
    </ul>
  );
}

function JudgementPicker({
  names,
  deckLeft,
  onGive,
  onSkip,
  tv,
}: {
  names: readonly string[];
  deckLeft: number;
  onGive: (player: number) => void;
  onSkip: () => void;
  tv: boolean;
}) {
  if (deckLeft === 0) {
    return (
      <div>
        <p className="font-medium text-kq-cream/80">There are no cards left to hand over. Mercy wins!</p>
        <Button variant="buy" size="lg" onClick={onSkip} className="mt-4">
          Finish
        </Button>
      </div>
    );
  }
  if (names.length === 0) {
    return (
      <div>
        <p className="font-medium text-kq-cream/80">
          Pick anyone in the circle, hand them the phone, then reveal their card.
        </p>
        <Button variant="buy" size="lg" onClick={() => onGive(0)} className={cn("mt-4", !tv && "w-full")}>
          Reveal their card
        </Button>
      </div>
    );
  }
  return (
    <ul
      className={cn("grid gap-2", tv ? "grid-cols-2" : "grid-cols-2 sm:grid-cols-3")}
      aria-label="Give the next card to"
    >
      {names.map((n, i) => (
        <li key={i}>
          <button
            type="button"
            onClick={() => onGive(i)}
            className="flex min-h-12 w-full items-center justify-center rounded-pill bg-kq-coral px-4 font-brand font-bold text-kq-ink shadow-chunk-sm transition-transform hover:-translate-y-0.5 motion-reduce:transition-none"
          >
            {n}
          </button>
        </li>
      ))}
    </ul>
  );
}

function PlayerList({ names, turn, highlight }: { names: readonly string[]; turn: number; highlight?: number }) {
  return (
    <ul className="flex flex-wrap gap-2" aria-label="Players">
      {names.map((n, i) => (
        <li
          key={i}
          aria-current={i === turn ? "true" : undefined}
          className={cn(
            "rounded-pill px-4 py-1.5 font-brand font-semibold",
            i === highlight
              ? "bg-kq-sun text-kq-navy"
              : i === turn
                ? "bg-kq-blue text-kq-navy"
                : "bg-kq-navy text-kq-cream/80",
          )}
        >
          {n}
        </li>
      ))}
    </ul>
  );
}
