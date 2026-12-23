import type { Metadata } from "next";
import { HandHeart, PartyPopper, Sparkles } from "lucide-react";

import { ButtonLink } from "@/components/ui/button";
import { ContentPlaceholder } from "@/components/ui/content-placeholder";
import { Dove } from "@/components/ui/glyphs";
import { KqCard } from "@/components/ui/kq-card";
import { PageHero } from "@/components/ui/page-hero";
import { Section } from "@/components/ui/section";
import { CARD_TYPES } from "@/content/card-types";

export const metadata: Metadata = {
  title: "About us",
  description:
    "Kingdom Quest Zone is a Christian social-gathering team bringing clean, God-honouring party games to your events.",
};

// DRAFT copy built from AGENTS.md §1: TODO(owner) approve. The founding story and team are TODO(content).
const PILLARS = [
  {
    icon: PartyPopper,
    title: "We come to your party",
    body: "Birthdays, youth meetings, church socials: our team arrives, runs the games and keeps the energy high from icebreakers to the closing prayer.",
  },
  {
    icon: Sparkles,
    title: "We make our own games",
    body: "Truth or Dare: Spirit Quest and Kingdom Match are designed by us, so every card is fun, clean and full of faith.",
  },
  {
    icon: HandHeart,
    title: "We keep it God-honouring",
    body: "No crude jokes, nothing that embarrasses anyone, nothing that mocks faith. Just the kind of laughter that leaves people lighter.",
  },
] as const;

const VALUES = [
  { name: "Decent", body: "Content everyone can enjoy, from teens to grandparents." },
  { name: "Encouraging", body: "Games that build people up, never tear them down." },
  { name: "God-honouring", body: "Faith at the centre, without being preachy." },
  { name: "Joyful", body: "Because a merry heart really does good like a medicine." },
] as const;

export default function AboutPage() {
  return (
    <>
      <PageHero
        tone="coral"
        pattern="squares"
        eyebrow="About us"
        title={
          <>
            Fun that keeps the <span className="text-kq-white [text-shadow:0_4px_0_var(--color-kq-navy)]">Kingdom</span>{" "}
            in the room.
          </>
        }
        intro="Kingdom Quest Zone is a Christian social-gathering team. We bring decent, godly party games to your events, and we make games you can play at home."
        aside={
          <div className="relative mx-auto h-64 w-64 sm:h-72 sm:w-72" aria-hidden>
            <KqCard variant="grace" className="absolute top-0 left-4 w-36 -rotate-12 sm:w-40">
              {CARD_TYPES.find((c) => c.variant === "grace")?.prompt}
            </KqCard>
            <KqCard variant="truth" compact className="absolute top-6 right-2 w-36 rotate-12 sm:w-40">
              {CARD_TYPES[0]?.prompt}
            </KqCard>
          </div>
        }
      />

      <Section id="what-we-do" tone="white" eyebrow="What we do" title="Party games with a purpose.">
        <ul className="grid gap-5 md:grid-cols-3">
          {PILLARS.map(({ icon: Icon, title, body }) => (
            <li key={title} className="rounded-card bg-kq-cream p-6 shadow-chunk-sm">
              <span className="grid size-12 place-items-center rounded-2xl bg-kq-coral text-kq-ink">
                <Icon className="size-6" aria-hidden />
              </span>
              <h3 className="mt-4 font-brand text-h3 font-bold text-kq-navy">{title}</h3>
              <p className="mt-2 text-body font-medium text-kq-ink/75">{body}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="story" eyebrow="Our story" title="How the quest began.">
        <ContentPlaceholder title="founding story">
          A few paragraphs from the team: who started Kingdom Quest Zone, when, and why. A real photo of the team at an
          event would go beautifully here.
        </ContentPlaceholder>
      </Section>

      <Section id="values" tone="navy" eyebrow="What we stand for" title="Four promises at every party.">
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map((v) => (
            <li key={v.name} className="rounded-card bg-kq-navy-900 p-6">
              <Dove className="size-8 text-kq-sun" aria-hidden />
              <h3 className="mt-4 font-brand text-h3 font-bold text-kq-white">{v.name}</h3>
              <p className="mt-2 text-body font-medium text-kq-cream/75">{v.body}</p>
            </li>
          ))}
        </ul>
        <figure className="mt-14 max-w-3xl">
          <blockquote className="font-brand text-h3 leading-snug font-medium text-kq-white">
            “A merry heart doeth good like a medicine: but a broken spirit drieth the bones.”
          </blockquote>
          <figcaption className="mt-3 font-brand text-small font-semibold text-kq-sky">Proverbs 17:22 · KJV</figcaption>
        </figure>
      </Section>

      <Section id="team" tone="white" eyebrow="The team" title="The people behind the party.">
        <ContentPlaceholder title="team members">
          Names, roles and photos of the hosts (with their permission). Hidden on the live site until added.
        </ContentPlaceholder>
      </Section>

      <Section id="cta" tone="blue">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <h2 className="max-w-xl font-brand text-h2 font-bold text-kq-navy">Ready for a party people remember?</h2>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/events" variant="buy" size="lg">
              Book us
            </ButtonLink>
            <ButtonLink href="/games" variant="secondary" size="lg">
              See our games
            </ButtonLink>
          </div>
        </div>
      </Section>
    </>
  );
}
