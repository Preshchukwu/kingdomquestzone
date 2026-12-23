import type { Metadata } from "next";
import { CreditCard, Landmark, Package, Smartphone } from "lucide-react";

import { ButtonLink } from "@/components/ui/button";
import { Faq, type FaqItem } from "@/components/ui/faq";
import { PageHero } from "@/components/ui/page-hero";
import { Section, Steps } from "@/components/ui/section";

export const metadata: Metadata = {
  title: "How to order",
  description:
    "How to buy the Spirit Quest deck and the e-versions: payment with Flutterwave, delivery and playing online.",
};

// DRAFT copy: TODO(owner) approve. Delivery zones, fees and times are open questions (AGENTS.md §8).
const DECK_STEPS = [
  { title: "Add to cart", body: "Pick the Spirit Quest deck (or the bundle) in the shop." },
  { title: "Your details", body: "Enter your name, phone number and delivery address at checkout." },
  { title: "Pay securely", body: "You'll be taken to Flutterwave to pay with card, bank transfer or USSD." },
  { title: "We deliver", body: "We confirm your order by email and send the deck to your door." },
] as const;

const DIGITAL_STEPS = [
  { title: "Choose a game", body: "Add the Spirit Quest e-version or Kingdom Match to your cart." },
  { title: "Sign in", body: "Use your email (we send a one-time code) or Google. No password to remember." },
  { title: "Pay once", body: "Pay through Flutterwave. No subscription, the game is yours to keep." },
  { title: "Play now", body: "Open “My games” and start playing. Add it to your Home screen like an app." },
] as const;

const PAYMENT = [
  { icon: CreditCard, title: "Debit or credit card", body: "Verve, Mastercard and Visa." },
  { icon: Landmark, title: "Bank transfer", body: "Pay from any Nigerian bank account." },
  { icon: Smartphone, title: "USSD", body: "Pay with a short code from your phone, no internet banking needed." },
] as const;

const FAQ: readonly FaqItem[] = [
  {
    q: "Is it safe to pay on your website?",
    a: "Yes. Payments happen on Flutterwave's secure checkout. We never see or store your card details.",
  },
  {
    q: "Do I need to download an app for the e-versions?",
    a: "No. The games run in your web browser on any phone, tablet, laptop or smart TV. You can add them to your Home screen so they open like an app.",
  },
  {
    q: "Is it a one-time payment?",
    a: "Yes. You pay once and the game stays on your account. There's no subscription.",
  },
  {
    q: "How much is delivery and how long does it take?",
    a: "We're finalising delivery areas, fees and times. They'll be shown at checkout before you pay.",
  },
  {
    q: "What if something goes wrong with my order?",
    a: "Reply to your order confirmation email or message us on Instagram @kingdomquestzone and we'll sort it out.",
  },
];

export default function HowToOrderPage() {
  return (
    <>
      <PageHero
        tone="cream"
        eyebrow="How to order"
        title={
          <>
            Ordering is <span className="text-kq-blue-700">easy as Amen.</span>
          </>
        }
        intro="Whether you want the deck in your hands or the games on your screen, here's exactly what happens."
      >
        <ButtonLink href="/shop" variant="buy">
          Go to the shop
        </ButtonLink>
        <ButtonLink href="#faq" variant="ghost">
          Questions
        </ButtonLink>
      </PageHero>

      <Section
        id="deck"
        tone="white"
        eyebrow="Physical deck"
        title={
          <span className="flex items-center gap-3">
            <Package className="size-9 shrink-0 text-kq-coral" aria-hidden /> Getting the deck.
          </span>
        }
      >
        <Steps steps={DECK_STEPS} />
      </Section>

      <Section
        id="digital"
        tone="navy"
        eyebrow="E-versions"
        title={
          <span className="flex items-center gap-3">
            <Smartphone className="size-9 shrink-0 text-kq-blue" aria-hidden /> Playing online.
          </span>
        }
      >
        <Steps steps={DIGITAL_STEPS} dark />
      </Section>

      <Section
        id="payment"
        eyebrow="Payment"
        title="Pay your way, safely."
        intro="All payments go through Flutterwave, a secure payment provider used across Africa."
      >
        <ul className="grid gap-5 md:grid-cols-3">
          {PAYMENT.map(({ icon: Icon, title, body }) => (
            <li key={title} className="rounded-card bg-kq-white p-6 shadow-chunk-sm">
              <span className="grid size-12 place-items-center rounded-2xl bg-kq-blue text-kq-navy">
                <Icon className="size-6" aria-hidden />
              </span>
              <h3 className="mt-4 font-brand text-h3 font-bold text-kq-navy">{title}</h3>
              <p className="mt-2 text-body font-medium text-kq-ink/75">{body}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="faq" tone="white" eyebrow="Questions" title="Good questions.">
        <div className="max-w-3xl">
          <Faq items={FAQ} />
        </div>
      </Section>
    </>
  );
}
