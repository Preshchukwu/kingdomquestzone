import { CalendarHeart, ChevronDown, Gamepad2 } from "lucide-react";
import { Magnetic } from "@/components/motion/magnetic";
import { ButtonLink } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Dove, Sparkle, Star } from "@/components/ui/glyphs";
import { HeroDeck } from "./hero-deck";
import { HeroMotion } from "./hero-motion";
import { HeroSky } from "./hero-sky";

/** Copy is DRAFT: TODO(owner) approve headline, lead and chips. */
const CHIPS = ["Clean", "Hilarious", "God-honouring"] as const;

/**
 * Homepage §1, Hero (2D version). Server-rendered and readable without JS; HeroMotion adds the
 * timeline. The lazy R3F deck will replace <HeroDeck/> on capable devices (not in lite mode).
 */
export function Hero() {
  return (
    <HeroMotion aria-labelledby="hero-title" className="relative isolate overflow-hidden bg-kq-blue">
      <HeroSky />

      <div data-hero-camera className="relative origin-[50%_30%]">
        {/* Backdrop: radial party light, slow light rays (md+, not lite), drifting glyphs */}
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(55%_45%_at_72%_42%,rgb(255_255_255/0.42),transparent_70%),radial-gradient(40%_35%_at_15%_85%,rgb(4_49_74/0.25),transparent_70%)]" />
          <div className="absolute top-[42%] left-[72%] hidden size-[150vmax] -translate-1/2 animate-[spin_90s_linear_infinite] bg-[repeating-conic-gradient(from_0deg,rgb(255_255_255/0.09)_0deg_7deg,transparent_7deg_20deg)] [mask-image:radial-gradient(closest-side,black,transparent_75%)] motion-reduce:animate-none md:block [html.lite_&]:animate-none" />
          <Dove className="absolute top-[13%] left-[47%] hidden w-14 text-kq-white/70 lg:block" />
          <Dove className="absolute right-[6%] bottom-[14%] hidden w-10 -scale-x-100 text-kq-white/50 lg:block" />
          <Sparkle className="absolute top-[14%] right-[30%] hidden size-6 text-kq-sun lg:block" />
          <Star className="absolute bottom-[22%] left-[44%] hidden size-4 text-kq-white/80 lg:block" />
          <Sparkle className="absolute top-[58%] left-[3%] hidden size-3 text-kq-white xl:block" />
        </div>

        <div className="mx-auto grid max-w-[80rem] items-center gap-12 px-5 pt-28 pb-20 sm:pt-36 sm:pb-24 lg:min-h-[min(100svh,62rem)] lg:grid-cols-[1.05fr_1fr] lg:gap-8 lg:px-10 lg:pt-32 lg:pb-28">
          <div data-hero-copy-wrap className="relative z-10 max-w-2xl">
            <div data-hero-copy data-reveal>
              <Eyebrow className="text-kq-navy" dot="bg-kq-coral">
                Christian party games · Nigeria
              </Eyebrow>
            </div>

            <h1
              id="hero-title"
              data-hero-headline
              data-reveal
              className="mt-5 font-brand text-[clamp(2.75rem,7vw,5.5rem)] leading-[0.95] font-bold tracking-[-0.015em] text-balance text-kq-navy"
            >
              Party games with a{" "}
              <span data-accent className="whitespace-nowrap text-kq-white [text-shadow:0_5px_0_var(--color-kq-navy)]">
                Kingdom heart.
              </span>
            </h1>

            <p data-hero-copy data-reveal className="mt-6 max-w-xl text-lead font-medium text-kq-navy">
              We bring Truth or Dare, Bible trivia and Kingdom Match to your party: clean, hilarious and full of faith.
              Or take the games home and play anywhere.
            </p>

            <div data-hero-copy data-reveal className="mt-9 flex flex-wrap items-center gap-x-4 gap-y-5">
              <Magnetic>
                <ButtonLink href="/events" size="lg" variant="secondary" icon={<CalendarHeart className="size-5" />}>
                  Book us for your event
                </ButtonLink>
              </Magnetic>
              <Magnetic>
                <ButtonLink href="/games/kingdom-match#demo" size="lg" variant="ghost">
                  <Gamepad2 className="size-5" aria-hidden />
                  Play a free game
                </ButtonLink>
              </Magnetic>
            </div>

            <ul
              data-hero-copy
              data-reveal
              className="mt-8 hidden flex-wrap items-center gap-x-3 sm:flex gap-y-2 font-brand text-sm font-semibold tracking-[0.12em] text-kq-navy uppercase"
              aria-label="What our games are"
            >
              {CHIPS.map((chip, i) => (
                <li key={chip} className="flex items-center gap-3">
                  {i > 0 ? <Sparkle className="size-3 text-kq-white" /> : null}
                  {chip}
                </li>
              ))}
            </ul>
          </div>

          <HeroDeck />
        </div>

        <a
          href="#quest"
          data-hero-copy
          data-reveal
          className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1 rounded-pill px-3 py-1 font-brand text-xs font-semibold tracking-[0.18em] text-kq-navy uppercase lg:flex"
        >
          Begin the quest
          <ChevronDown className="size-5 animate-bounce motion-reduce:animate-none" aria-hidden />
        </a>
      </div>
    </HeroMotion>
  );
}
