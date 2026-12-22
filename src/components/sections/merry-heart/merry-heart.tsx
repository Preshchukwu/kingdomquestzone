import { ArrowRight } from "lucide-react";

import { ButtonLink } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Dove, Sparkle } from "@/components/ui/glyphs";
import { KqCard } from "@/components/ui/kq-card";
import { Polaroid } from "@/components/ui/polaroid";
import { EVENT_PHOTOS } from "@/content/event-photos";
import { SHOW_PLACEHOLDERS } from "@/lib/placeholders";
import { MerryMotion } from "./merry-motion";

/**
 * Homepage §2, "A merry heart doeth good" (design-system §9.2).
 * Proverbs 17:22, KJV (public domain). Words are pre-split on the server (no SplitText) so the verse
 * reads normally for screen readers and with JS off. Who-we-are copy is DRAFT: TODO(owner) approve.
 */

/** First clause, set huge. `accent` words form the one highlighted phrase. */
const VERSE_MAIN: readonly { w: string; accent?: true }[] = [
  { w: "A" },
  { w: "merry", accent: true },
  { w: "heart", accent: true },
  { w: "doeth" },
  { w: "good" },
  { w: "like" },
  { w: "a" },
  { w: "medicine:" },
];
const VERSE_TAIL = "but a broken spirit drieth the bones.";

const OCCASIONS = ["Birthdays", "Youth meetings", "Church socials", "Weddings", "Team bonding"] as const;

const POLAROID_SLOTS = [
  { rot: -7, className: "left-[2%] top-[8%] w-[54%]" },
  { rot: 6, className: "right-[0%] top-[0%] w-[52%]" },
  { rot: -2, className: "left-[22%] top-[30%] w-[56%]" },
] as const;

function Word({ w }: { w: string }) {
  return (
    <span data-word className="inline-block will-change-[opacity,transform]">
      {w}
    </span>
  );
}

function VerseMain() {
  const before = VERSE_MAIN.slice(0, 1);
  const accent = VERSE_MAIN.filter((x) => x.accent);
  const after = VERSE_MAIN.slice(1 + accent.length);
  return (
    <p className="font-poster text-[clamp(3.25rem,10.5vw,10rem)] leading-[0.92] tracking-[0.005em] text-kq-navy uppercase">
      {before.map(({ w }) => (
        <Word key={w} w={w} />
      ))}{" "}
      <span className="relative inline-block whitespace-nowrap text-kq-coral">
        {accent.map(({ w }, i) => (
          <span key={w}>
            {i > 0 ? " " : null}
            <Word w={w} />
          </span>
        ))}
        {/* Hand-drawn smile underline, drawn on scroll */}
        <svg
          data-merry-underline
          aria-hidden
          viewBox="0 0 300 24"
          preserveAspectRatio="none"
          className="absolute bottom-[0.02em] left-[2%] h-[0.1em] w-[96%] overflow-visible text-kq-coral"
        >
          <path
            d="M4 8 C 60 22, 120 24, 170 18 S 260 6, 296 4"
            fill="none"
            stroke="currentColor"
            strokeWidth="6"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </span>{" "}
      {after.map(({ w }, i) => (
        <span key={`${w}-${i}`}>
          {i > 0 ? " " : null}
          <Word w={w} />
        </span>
      ))}
    </p>
  );
}

/** "Doctor's orders" capsule sticker: a playful nod to "like a medicine". Copy DRAFT, TODO(owner). */
function PillSticker() {
  return (
    <div data-merry-pill className="inline-block rotate-[-8deg]" aria-hidden>
      <div className="flex overflow-hidden rounded-pill font-brand text-sm font-bold shadow-chunk-sm ring-2 ring-kq-navy sm:text-base">
        <span className="bg-kq-blue px-4 py-2 text-kq-navy">Take 1 game</span>
        <span className="bg-kq-coral px-4 py-2 text-kq-ink">laugh twice daily</span>
      </div>
    </div>
  );
}

function PhotoStack() {
  const photos = EVENT_PHOTOS.slice(0, 3);
  const usePlaceholders = photos.length === 0 && SHOW_PLACEHOLDERS;

  // Production with no real photos yet: an honest stack of deck cards, no fake memories.
  if (photos.length === 0 && !usePlaceholders) {
    return (
      <div data-merry-stack className="relative mx-auto aspect-square w-full max-w-[26rem]" aria-hidden>
        {(["back", "dare", "truth"] as const).map((variant, i) => (
          <div
            key={variant}
            data-merry-photo
            className={`absolute ${POLAROID_SLOTS[i]!.className}`}
            style={{ rotate: `${POLAROID_SLOTS[i]!.rot}deg` }}
          >
            <div data-merry-photo-inner>
              <KqCard variant={variant}>{variant === "back" ? null : "Your party could be next!"}</KqCard>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div
      data-merry-stack
      className="relative mx-auto aspect-[1/1.05] w-full max-w-[26rem] lg:max-w-[30rem]"
      role="group"
      aria-label={usePlaceholders ? "Event photo placeholders" : "Photos from Kingdom Quest events"}
    >
      {POLAROID_SLOTS.map((slot, i) => {
        const photo = photos[i];
        return (
          <div
            key={i}
            data-merry-photo
            className={`absolute ${slot.className}`}
            style={{ rotate: `${slot.rot}deg`, zIndex: i + 1 }}
          >
            {/* GSAP animates this inner layer: it folds CSS `rotate` into its own transform, so
                tweening the slot itself would wipe the tilt. */}
            <div data-merry-photo-inner>
              {photo ? (
                <Polaroid src={photo.src} alt={photo.alt} caption={photo.caption} />
              ) : (
                <Polaroid placeholder caption="Caption: TODO(content)" />
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function MerryHeart() {
  return (
    <MerryMotion
      id="quest"
      aria-labelledby="merry-title"
      className="relative isolate scroll-mt-24 overflow-hidden bg-kq-cream"
    >
      {/* Pinned sections expose a skip link (design-system §11). */}
      <a
        href="#book"
        className="sr-only z-20 rounded-pill bg-kq-sun px-4 py-2 font-brand font-semibold text-kq-navy focus:not-sr-only focus:absolute focus:top-4 focus:left-4"
      >
        Skip to booking
      </a>

      {/* ---- The verse (pinned scrub scene) ---- */}
      <div data-merry-verse className="relative flex min-h-[100svh] items-center py-24">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-[radial-gradient(50%_40%_at_50%_50%,rgb(0_163_255/0.12),transparent_70%)]" />
          <Sparkle data-merry-glyph className="absolute top-[18%] left-[10%] size-6 text-kq-sun" />
          <Sparkle data-merry-glyph className="absolute right-[12%] bottom-[20%] size-8 text-kq-blue" />
          <Dove data-merry-glyph className="absolute top-[14%] right-[16%] hidden w-14 text-kq-blue/60 sm:block" />
        </div>

        <figure className="mx-auto w-full max-w-[80rem] px-5 text-center lg:px-10">
          <figcaption className="mb-8 flex justify-center">
            <Eyebrow className="text-kq-blue-700" dot="bg-kq-blue">
              Proverbs 17:22 · KJV
            </Eyebrow>
          </figcaption>
          <blockquote cite="https://www.biblegateway.com/passage/?search=Proverbs%2017%3A22&version=KJV">
            <VerseMain />
            <p data-merry-tail className="mx-auto mt-6 max-w-xl font-brand text-h3 font-medium text-kq-navy/60 sm:mt-8">
              {VERSE_TAIL}
            </p>
          </blockquote>
          <div className="mt-10 flex justify-center">
            <PillSticker />
          </div>
        </figure>
      </div>

      {/* ---- Who we are ---- */}
      <div className="mx-auto grid max-w-[80rem] items-center gap-14 px-5 pb-[clamp(5rem,12vw,10rem)] lg:grid-cols-[1fr_1.05fr] lg:gap-10 lg:px-10">
        <div data-merry-about className="max-w-xl">
          <div data-merry-about-item>
            <Eyebrow className="text-kq-coral-700" dot="bg-kq-coral">
              Who we are
            </Eyebrow>
          </div>
          <h2
            id="merry-title"
            data-merry-about-item
            className="mt-4 font-brand text-h2 font-bold text-balance text-kq-navy"
          >
            We bring the games. <span className="text-kq-blue-700">God brings the joy.</span>
          </h2>
          <p data-merry-about-item className="mt-6 text-lead font-medium text-kq-ink/80">
            Kingdom Quest Zone is a Christian social-gathering team. We come to your party and run games that get
            everyone laughing, talking and growing closer, with nothing you&apos;d be shy to play in front of your
            pastor.
          </p>
          <ul data-merry-about-item className="mt-8 flex flex-wrap gap-2.5" aria-label="Events we come to">
            {OCCASIONS.map((o) => (
              <li
                key={o}
                className="rounded-pill border-2 border-kq-navy/15 bg-kq-white px-4 py-1.5 font-brand text-sm font-semibold text-kq-navy"
              >
                {o}
              </li>
            ))}
          </ul>
          <div data-merry-about-item className="mt-10">
            <ButtonLink href="/events" variant="primary" icon={<ArrowRight className="size-5" />}>
              Bring us to your party
            </ButtonLink>
          </div>
        </div>

        <PhotoStack />
      </div>
    </MerryMotion>
  );
}
