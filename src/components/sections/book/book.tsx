import { Magnetic } from "@/components/motion/magnetic";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Dove, Sparkle, Star } from "@/components/ui/glyphs";
import { KqCard } from "@/components/ui/kq-card";
import { BookMotion } from "./book-motion";

/**
 * Big ticket-shaped CTA: notched sides + perforation like an event ticket. Hover/focus flips it to
 * reveal the next step (CardFlip). Reduced motion: crossfade.
 */
function TicketButton() {
  const ticket =
    "relative flex h-full items-center gap-4 rounded-2xl px-8 [mask:radial-gradient(circle_at_0_50%,transparent_14px,black_15px)_left/51%_100%_no-repeat,radial-gradient(circle_at_100%_50%,transparent_14px,black_15px)_right/51%_100%_no-repeat]";
  return (
    <Magnetic>
      <a
        href="/events"
        className="group kq-flip block h-20 w-[min(84vw,22rem)] focus-visible:outline-offset-8"
        aria-label="Book your date: go to the booking form"
      >
        <span className="kq-flip-inner block transition-transform duration-500 group-hover:[transform:rotateX(180deg)] group-focus-visible:[transform:rotateX(180deg)] motion-reduce:group-hover:[transform:none]">
          <span className={`kq-flip-face block bg-kq-navy text-kq-white shadow-chunk ${ticket}`}>
            <span className="font-poster text-3xl tracking-wide uppercase">Book your date</span>
            <span className="ml-auto h-10 border-l-2 border-dashed border-kq-white/40 pl-4 font-brand text-xs font-semibold text-kq-sky uppercase">
              Admit
              <br />
              all
            </span>
          </span>
          <span className={`kq-flip-face block bg-kq-sun text-kq-navy [transform:rotateX(180deg)] ${ticket}`}>
            <span className="font-brand text-xl font-bold">Pick a date & tell us about it →</span>
          </span>
        </span>
      </a>
    </Magnetic>
  );
}

/** Homepage §9, booking CTA panel (Sonera "Bring X to your stage" reference). */
export function Book() {
  return (
    <section
      id="book"
      aria-labelledby="book-title"
      className="scroll-mt-20 bg-kq-cream px-3 py-[clamp(3rem,6vw,5rem)] sm:px-6"
    >
      <BookMotion className="relative isolate mx-auto max-w-[90rem] overflow-hidden rounded-panel bg-kq-coral px-6 py-16 sm:px-12 sm:py-20 lg:px-20 lg:py-24">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-[radial-gradient(60%_60%_at_85%_30%,rgb(255_255_255/0.28),transparent_70%)]" />
          <Dove data-book-float className="absolute top-[12%] right-[34%] w-16 text-kq-white/80" />
          <Sparkle data-book-float className="absolute top-[18%] left-[52%] size-7 text-kq-sun" />
          <Star data-book-float className="absolute right-[8%] bottom-[14%] size-6 text-kq-navy/40" />
        </div>

        <div className="grid items-center gap-12 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <Eyebrow className="text-kq-navy" dot="bg-kq-white">
              Bookings open
            </Eyebrow>
            <h2
              id="book-title"
              data-book-title
              className="mt-5 font-poster text-[clamp(3.2rem,9vw,8.5rem)] leading-[0.88] text-kq-navy uppercase"
            >
              Bring Kingdom Quest <span className="text-kq-white">to your party.</span>
            </h2>
            <p className="mt-6 max-w-lg text-lead font-semibold text-kq-ink">
              Birthdays, youth nights, church socials, weddings. Tell us the date and the crowd, and we&apos;ll bring
              the games, the hosts and the joy.
            </p>
            <div className="mt-10">
              <TicketButton />
            </div>
          </div>

          {/* Waving knight goes here once the Rive mascot exists (TODO(owner): mascot art). */}
          <div aria-hidden className="relative mx-auto hidden h-80 w-72 lg:block">
            <div data-book-card className="absolute top-6 left-0 w-40 -rotate-12">
              <KqCard variant="dare">Act like Jonah trying to escape from God&apos;s assignment.</KqCard>
            </div>
            <div data-book-card className="absolute top-0 right-0 w-40 rotate-12">
              <KqCard variant="truth">If your prayer life had a nickname, what would it be?</KqCard>
            </div>
            <div data-book-card className="absolute top-16 left-1/2 w-44 -translate-x-1/2">
              <KqCard variant="back" />
            </div>
          </div>
        </div>
      </BookMotion>
    </section>
  );
}
