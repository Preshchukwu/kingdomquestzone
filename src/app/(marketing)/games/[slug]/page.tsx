import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Clock, Users } from "lucide-react";

import { GameVisual } from "@/components/games/game-visual";
import { DrawCard } from "@/components/sections/play/draw-card";
import { MatchDemo } from "@/components/sections/play/match-demo";
import { ProductCard } from "@/components/shop/product-card";
import { ButtonLink } from "@/components/ui/button";
import { KqCard } from "@/components/ui/kq-card";
import { PageHero } from "@/components/ui/page-hero";
import { Section, Steps } from "@/components/ui/section";
import { CARD_TYPES } from "@/content/card-types";
import { findGame, GAMES } from "@/content/games";
import { findProduct, type ShopProduct } from "@/content/products";
import { GAMES_OPEN_FOR_TESTING } from "@/lib/game-access";

export function generateStaticParams() {
  return GAMES.map((g) => ({ slug: g.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const game = findGame((await params).slug);
  return game ? { title: game.name, description: game.summary } : {};
}

export default async function GamePage({ params }: Props) {
  const game = findGame((await params).slug);
  if (!game) notFound();
  const products = game.productSlugs.map(findProduct).filter((p): p is ShopProduct => p !== undefined);
  const isTod = game.slug === "truth-or-dare";

  return (
    <>
      <PageHero
        tone={isTod ? "blue" : "navy"}
        pattern={isTod ? "wave" : "zigzag"}
        back={{ href: "/games", label: "All games" }}
        eyebrow={game.formats.join(" · ")}
        title={game.name}
        intro={
          <>
            <p className="font-semibold">{game.tagline}</p>
            <p className="mt-3">{game.summary}</p>
          </>
        }
        aside={<GameVisual slug={game.slug} />}
      >
        {GAMES_OPEN_FOR_TESTING ? (
          <ButtonLink href={`/play/${game.slug}`} variant={isTod ? "secondary" : "primary"}>
            Play the full game
          </ButtonLink>
        ) : null}
        <ButtonLink href="#demo" variant={isTod ? "secondary" : "primary"}>
          Play the free demo
        </ButtonLink>
        <ButtonLink href="#buy" variant="buy">
          Get the full game
        </ButtonLink>
      </PageHero>

      <Section
        id="how-to-play"
        eyebrow="How to play"
        title="Learn it in a minute."
        intro={
          <p className="flex flex-wrap gap-x-6 gap-y-2 font-brand text-base font-semibold text-kq-navy">
            <span className="flex items-center gap-2">
              <Users className="size-5" aria-hidden /> {game.players} players
            </span>
            <span className="flex items-center gap-2">
              <Clock className="size-5" aria-hidden /> {game.time}
            </span>
          </p>
        }
      >
        <Steps steps={game.howToPlay} />
      </Section>

      {isTod ? (
        <Section tone="white" id="card-types" eyebrow="In the deck" title="Five kinds of card.">
          <ul className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5">
            {CARD_TYPES.map((c) => (
              <li key={c.variant}>
                <KqCard variant={c.variant}>{c.prompt}</KqCard>
                <p className="mt-4 font-brand text-lg font-bold text-kq-navy">
                  {c.name} <span className="text-sm font-semibold text-kq-ink/55">×{c.count}</span>
                </p>
                <p className="mt-1 text-small font-medium text-kq-ink/70">{c.mechanic}</p>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      <Section
        tone="night"
        id="demo"
        eyebrow="Free demo"
        title={isTod ? "Draw a sample card." : "Play one free round."}
        intro={
          isTod
            ? "A taste of the deck with sample cards. The full e-version has all 40, plus Grace and Judgement Day in action."
            : "Six sample pairs. Find them all and see how fast you are. The full game has more verses, bigger boards and multiplayer."
        }
      >
        {isTod ? <DrawCard /> : <MatchDemo />}
      </Section>

      <Section id="buy" eyebrow="Get the full game" title="Keep the quest going.">
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => (
            <li key={p.slug}>
              <ProductCard product={p} />
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
