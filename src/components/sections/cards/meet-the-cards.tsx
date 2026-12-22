import { Eyebrow } from "@/components/ui/eyebrow";
import { KqCard } from "@/components/ui/kq-card";
import { CARD_TYPES } from "@/content/card-types";
import { CardsMotion } from "./cards-motion";

const TOTAL = CARD_TYPES.reduce((n, c) => n + c.count, 0);

/**
 * Homepage §4, "Meet the cards" (design-system §9.4).
 * Static markup = a swipeable row with every card face-up (no-JS, lite, reduced motion).
 * CardsMotion upgrades it to a pinned horizontal scroll where each card flips as it crosses the
 * centre, then the last card steps forward as the row dims, then hands over to "Play right here".
 */
export function MeetTheCards() {
  return (
    <CardsMotion
      id="cards"
      aria-labelledby="cards-title"
      className="relative isolate scroll-mt-20 bg-kq-navy-900 text-kq-cream"
    >
      <a
        href="#book"
        className="sr-only z-30 rounded-pill bg-kq-sun px-4 py-2 font-brand font-semibold text-kq-navy focus:not-sr-only focus:absolute focus:top-4 focus:left-4"
      >
        Skip to booking
      </a>
      <div data-cards-pin className="relative flex flex-col justify-center overflow-hidden py-[clamp(4rem,8vw,6rem)]">
        <header className="mx-auto w-full max-w-[80rem] px-5 lg:px-10">
          <Eyebrow className="text-kq-sky" dot="bg-kq-sun">
            Meet the cards
          </Eyebrow>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-x-10 gap-y-4 [@media(max-height:46rem)]:in-[.cards-pinned]:mt-2 [@media(max-height:46rem)]:in-[.cards-pinned]:gap-y-2">
            <h2
              id="cards-title"
              className="max-w-2xl font-brand text-h2 font-bold text-balance [@media(max-height:46rem)]:in-[.cards-pinned]:text-[clamp(1.75rem,6svh,2.5rem)]"
            >
              Five card types. <span className="text-kq-blue">Endless</span> laughs.
            </h2>
            <p className="font-brand text-small font-semibold text-kq-sky">
              {TOTAL} cards in the box: {CARD_TYPES.map((c) => `${c.count} ${c.name}`).join(" · ")}
            </p>
          </div>
        </header>

        <div
          data-cards-viewport
          className="mt-10 snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] lg:mt-14"
        >
          <ol
            data-cards-track
            className="flex w-max gap-6 px-5 pb-6 sm:gap-10 lg:px-[max(2.5rem,calc((100vw-80rem)/2+2.5rem))]"
          >
            {CARD_TYPES.map((card, i) => (
              <li
                key={card.variant}
                data-cards-item
                className="w-[min(68vw,17rem)] shrink-0 snap-center sm:w-[18rem]"
                aria-label={`${card.name} card`}
              >
                <div data-cards-tilt className="[transform-style:preserve-3d]">
                  <div data-cards-flip className="kq-flip aspect-[5/7]" data-up="true">
                    <div className="kq-flip-inner" data-cards-inner>
                      <div className="kq-flip-face kq-flip-back" aria-hidden>
                        <KqCard variant="back" />
                      </div>
                      <div className="kq-flip-face kq-flip-front">
                        <KqCard variant={card.variant}>{card.prompt}</KqCard>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="mt-6 px-1 [@media(max-height:46rem)]:in-[.cards-pinned]:mt-3">
                  <p className="flex items-baseline gap-3">
                    <span className="font-poster text-3xl text-kq-blue">0{i + 1}</span>
                    <span className="font-brand text-h3 font-semibold [@media(max-height:46rem)]:in-[.cards-pinned]:text-lg">
                      {card.name}
                    </span>
                    <span className="ml-auto rounded-pill bg-kq-navy px-2.5 py-0.5 font-brand text-xs font-semibold text-kq-sky">
                      ×{card.count}
                    </span>
                  </p>
                  <p className="mt-2 text-small font-medium text-kq-cream/75 [@media(max-height:46rem)]:in-[.cards-pinned]:hidden">
                    {card.mechanic}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </CardsMotion>
  );
}
