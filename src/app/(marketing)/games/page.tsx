import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock, Users } from "lucide-react";

import { GameVisual } from "@/components/games/game-visual";
import { ButtonLink } from "@/components/ui/button";
import { PageHero } from "@/components/ui/page-hero";
import { Section } from "@/components/ui/section";
import { GAMES } from "@/content/games";
import { cn } from "@/lib/cn";

export const metadata: Metadata = {
  title: "Our games",
  description: "Truth or Dare: Spirit Quest and Kingdom Match: clean, God-honouring party games. Try both free.",
};

export default function GamesPage() {
  return (
    <>
      <PageHero
        tone="navy"
        eyebrow="Our games"
        title={
          <>
            Two games. <span className="text-kq-blue">One holy</span> good time.
          </>
        }
        intro="Clean, encouraging party games your pastor, your parents and your friends will all love. Try both free, right in your browser."
      >
        <ButtonLink href="/games/truth-or-dare#demo" variant="primary">
          Try Truth or Dare
        </ButtonLink>
        <ButtonLink href="/games/kingdom-match#demo" variant="buy">
          Try Kingdom Match
        </ButtonLink>
      </PageHero>

      <Section id="all-games" tone="cream">
        <ul className="grid gap-8 lg:grid-cols-2">
          {GAMES.map((g, i) => (
            <li key={g.slug}>
              <article className="group relative flex h-full flex-col overflow-hidden rounded-panel bg-kq-white shadow-chunk">
                <div className={cn("px-6 pt-10 pb-4", i === 0 ? "bg-kq-blue" : "bg-heritage-deep")}>
                  <GameVisual slug={g.slug} />
                </div>
                <div className="flex flex-1 flex-col p-6 sm:p-8">
                  <p className="font-brand text-eyebrow font-semibold text-kq-coral-700 uppercase">
                    {g.formats.join(" · ")}
                  </p>
                  <h2 className="mt-2 font-brand text-h2 font-bold text-kq-navy">
                    <Link
                      href={`/games/${g.slug}`}
                      className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:outline-offset-[-6px] focus-visible:after:outline-kq-sun"
                    >
                      {g.name}
                    </Link>
                  </h2>
                  <p className="mt-2 font-brand text-lg font-semibold text-kq-blue-700">{g.tagline}</p>
                  <p className="mt-4 text-body font-medium text-kq-ink/80">{g.summary}</p>
                  <ul className="mt-5 flex flex-wrap gap-2 text-sm font-semibold text-kq-navy">
                    <li className="flex items-center gap-1.5 rounded-pill bg-kq-blue-100 px-3 py-1.5">
                      <Users className="size-4" aria-hidden /> {g.players} players
                    </li>
                    <li className="flex items-center gap-1.5 rounded-pill bg-kq-blue-100 px-3 py-1.5">
                      <Clock className="size-4" aria-hidden /> {g.time}
                    </li>
                  </ul>
                  <p
                    className="mt-auto flex items-center gap-2 pt-8 font-brand font-semibold text-kq-blue-700"
                    aria-hidden
                  >
                    How to play and free demo
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
                  </p>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="navy" id="party" eyebrow="Want us to run it?" title="We bring the games to your party.">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <p className="max-w-xl text-lead font-medium text-kq-cream/80">
            Birthdays, youth meetings, church socials: our team hosts the whole programme so you can enjoy your own
            party.
          </p>
          <ButtonLink href="/events" variant="buy" size="lg">
            Book us for your event
          </ButtonLink>
        </div>
      </Section>
    </>
  );
}
