import type { Metadata } from "next";
import { Cake, Church, Gift, Heart, Sparkles, Users } from "lucide-react";
import { Suspense } from "react";

import { BookingForm, BookingFormFallback } from "@/components/forms/booking-form";
import { PartyPlanner } from "@/components/sections/planner/party-planner";
import { ButtonLink } from "@/components/ui/button";
import { ContentPlaceholder } from "@/components/ui/content-placeholder";
import { Faq, type FaqItem } from "@/components/ui/faq";
import { KqCard } from "@/components/ui/kq-card";
import { PageHero } from "@/components/ui/page-hero";
import { Section, Steps } from "@/components/ui/section";
import { WhatsAppChatLink } from "@/components/ui/whatsapp-chat";
import { CARD_TYPES } from "@/content/card-types";

export const metadata: Metadata = {
  title: "Book us for your event",
  description:
    "Bring Kingdom Quest Zone to your birthday, youth meeting or church social. We host clean, God-honouring party games for every age.",
};

// DRAFT copy: TODO(owner) approve. Service area, packages/pricing and reply time are open questions (AGENTS.md §8).
const EVENTS = [
  { icon: Cake, name: "Birthdays", body: "From sweet sixteens to fiftieths." },
  { icon: Users, name: "Youth meetings", body: "Icebreakers and games that get everyone talking." },
  { icon: Church, name: "Church socials", body: "Fellowship nights, retreats and picnics." },
  { icon: Heart, name: "Weddings", body: "Fun for the reception or the couple's shower." },
  { icon: Gift, name: "Family & friends", body: "Hangouts, holidays and game nights." },
  { icon: Sparkles, name: "Something else?", body: "Tell us about it. We love a new challenge." },
] as const;

const STEPS = [
  {
    title: "Send a request",
    body: "Fill in the form below and send it to us on WhatsApp. It takes two minutes and costs nothing.",
  },
  { title: "We get in touch", body: "Our team replies on WhatsApp to hear more about your event." },
  { title: "Plan it together", body: "We agree the games, timing and details that suit your guests." },
  { title: "Party time", body: "We arrive, set up and host the whole programme. You enjoy your party." },
] as const;

const FAQ: readonly FaqItem[] = [
  {
    q: "How much does it cost?",
    a: "Every event is different. Send a request on WhatsApp and we'll come back to you with the options for your party.",
  },
  { q: "Where do you go?", a: "Tell us your city or town in the form and we'll let you know if we can come." },
  {
    q: "How far ahead should I book?",
    a: "As early as you can, especially for weekends and holidays. Send the request now and we'll check the date.",
  },
  {
    q: "Is it suitable for all ages?",
    a: "Yes. We pick the games and cards to fit your group, from teens to grandparents.",
  },
  {
    q: "What do we need to provide?",
    a: "Space for everyone to sit or stand together. We'll tell you about anything else, like a screen for Kingdom Match.",
  },
];

export default function EventsPage() {
  return (
    <>
      <PageHero
        tone="coral"
        pattern="zigzag"
        eyebrow="Book us"
        title={
          <>
            Bring Kingdom Quest{" "}
            <span className="text-kq-white [text-shadow:0_4px_0_var(--color-kq-navy)]">to your party.</span>
          </>
        }
        intro="Our team comes to you and hosts clean, God-honouring party games from the first hello to the closing prayer."
        aside={
          <div className="relative mx-auto h-64 w-72" aria-hidden>
            <KqCard variant="judgement" className="absolute top-2 left-0 w-36 -rotate-12 sm:w-40">
              {CARD_TYPES.find((c) => c.variant === "judgement")?.prompt}
            </KqCard>
            <KqCard variant="back" className="absolute top-0 right-0 w-36 rotate-[10deg] sm:w-40" />
          </div>
        }
      >
        <ButtonLink href="#request" variant="secondary" size="lg">
          Request a booking
        </ButtonLink>
        <ButtonLink href="#planner" variant="ghost" size="lg">
          Plan your party first
        </ButtonLink>
      </PageHero>

      <Section id="occasions" tone="white" eyebrow="We come to" title="Any gathering that needs more joy.">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {EVENTS.map(({ icon: Icon, name, body }) => (
            <li key={name} className="flex gap-4 rounded-card bg-kq-cream p-5">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-kq-blue text-kq-navy">
                <Icon className="size-6" aria-hidden />
              </span>
              <div>
                <h3 className="font-brand text-lg font-bold text-kq-navy">{name}</h3>
                <p className="mt-1 text-small font-medium text-kq-ink/75">{body}</p>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="how-it-works" tone="navy" eyebrow="How booking works" title="Four easy steps.">
        <Steps steps={STEPS} dark />
      </Section>

      <Section
        id="planner"
        eyebrow="Plan your party"
        title="What are we playing at yours?"
        intro="Slide to your guest count, then send the plan straight into the form below."
      >
        <PartyPlanner />
      </Section>

      <Section id="packages" tone="white" eyebrow="Packages" title="What's included.">
        <ContentPlaceholder title="packages or pricing">
          The team&apos;s packages (or a &quot;request a quote&quot; note), what each includes and how long a session
          runs. Hidden on the live site until confirmed.
        </ContentPlaceholder>
      </Section>

      <Section id="request" tone="blue" eyebrow="Request a booking" title="Tell us about your event.">
        <div className="max-w-3xl">
          <Suspense fallback={<BookingFormFallback />}>
            <BookingForm />
          </Suspense>
          <p className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 font-semibold text-kq-navy">
            Just have a question?
            <WhatsAppChatLink label="Chat with us on WhatsApp" className="bg-kq-navy text-kq-white" />
          </p>
        </div>
      </Section>

      <Section id="faq" tone="white" eyebrow="Questions" title="Booking questions.">
        <div className="max-w-3xl">
          <Faq items={FAQ} />
        </div>
      </Section>
    </>
  );
}
