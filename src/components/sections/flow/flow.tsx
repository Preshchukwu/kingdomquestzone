import { DoorOpen, Grid3x3, Layers, Trophy } from "lucide-react";
import type { ReactNode } from "react";

import { Eyebrow } from "@/components/ui/eyebrow";
import { Dove, Sparkle } from "@/components/ui/glyphs";
import { FLOW_STOPS } from "@/content/flow";
import { cn } from "@/lib/cn";
import { FlowMotion } from "./flow-motion";

const ICONS: Record<(typeof FLOW_STOPS)[number]["icon"], ReactNode> = {
  door: <DoorOpen className="size-6" />,
  cards: <Layers className="size-6" />,
  trophy: <Trophy className="size-6" />,
  grid: <Grid3x3 className="size-6" />,
  dove: <Dove className="w-7" />,
};

/** Fixed night-sky star positions (no Math.random in render). */
const STARS: readonly [number, number][] = [
  [8, 84],
  [17, 92],
  [26, 80],
  [38, 95],
  [47, 86],
  [58, 91],
  [66, 82],
  [74, 94],
  [83, 87],
  [91, 80],
  [5, 96],
  [33, 88],
  [52, 97],
  [70, 89],
  [95, 93],
  [12, 78],
  [62, 77],
  [88, 76],
];

/** The knight's shield (stand-in for the Rive knight until the mascot file exists). */
function ShieldToken() {
  return (
    <div
      data-flow-token
      aria-hidden
      className="absolute top-0 left-0 z-20 hidden w-12 drop-shadow-[0_6px_0_rgb(4_49_74/0.5)] sm:w-14"
    >
      <svg viewBox="0 0 48 56">
        <path
          d="M24 2 44 9v17c0 13-9 22-20 28C13 48 4 39 4 26V9L24 2Z"
          fill="var(--color-kq-coral)"
          stroke="var(--color-kq-navy)"
          strokeWidth="3"
        />
        <path d="M24 13v28M15 23h18" stroke="var(--color-kq-white)" strokeWidth="5" strokeLinecap="round" />
      </svg>
    </div>
  );
}

/**
 * Homepage §3, "How a Kingdom Quest night flows" (design-system §9.3).
 * The background is one tall gradient (afternoon blue → sunset coral → night navy), so the sky
 * shifts as you scroll at zero animation cost. FlowMotion draws the road through the stops and walks
 * the knight's shield along it. Without JS: a dotted guide line instead of the road.
 */
export function Flow() {
  return (
    <FlowMotion
      id="flow"
      aria-labelledby="flow-title"
      className="relative isolate scroll-mt-20 overflow-hidden bg-[linear-gradient(to_bottom,var(--color-kq-blue-100)_0%,var(--color-kq-blue)_22%,#ffb36b_48%,var(--color-kq-coral)_60%,#6b3a5e_74%,var(--color-kq-navy)_86%,var(--color-kq-navy-900)_100%)] pt-[clamp(5rem,10vw,8rem)] pb-[clamp(6rem,12vw,10rem)]"
    >
      {/* Sun sinking through the afternoon, stars at night */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div
          data-flow-sun
          className="absolute top-[14%] right-[8%] size-[clamp(6rem,16vw,14rem)] rounded-full bg-[radial-gradient(circle,#fff4c2_0%,var(--color-kq-sun)_45%,rgb(245_197_24/0)_70%)]"
        />
        {STARS.map(([x, y], i) => (
          <span
            key={i}
            className="absolute size-1 animate-pulse rounded-full bg-kq-white motion-reduce:animate-none"
            style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${(i % 5) * 0.4}s` }}
          />
        ))}
        <Sparkle className="absolute top-[82%] left-[20%] size-4 text-kq-sun" />
        <Sparkle className="absolute top-[90%] right-[14%] size-5 text-kq-sky" />
      </div>

      <div className="mx-auto max-w-[80rem] px-5 lg:px-10">
        <header className="mx-auto max-w-2xl text-center">
          <Eyebrow className="justify-center text-kq-navy" dot="bg-kq-coral">
            The night, step by step
          </Eyebrow>
          <h2 id="flow-title" className="mt-4 font-brand text-h2 font-bold text-balance text-kq-navy">
            How a Kingdom Quest night flows
          </h2>
          <p className="mt-4 text-lead font-medium text-kq-navy/80">
            From the first hello to the closing prayer, we run the whole programme. You just bring the people.
          </p>
        </header>

        <div data-flow-road-wrap className="relative mt-16 lg:mt-24">
          {/* Road: path is computed from the stop anchors on the client */}
          <svg data-flow-svg aria-hidden className="pointer-events-none absolute inset-0 size-full overflow-visible">
            <path
              data-flow-road-base
              fill="none"
              stroke="rgb(255 255 255 / 0.75)"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray="2 14"
            />
            {/* progress: drawn on scroll (DrawSVG owns its dasharray, so it is solid) */}
            <path data-flow-road fill="none" stroke="var(--color-kq-sun)" strokeWidth="6" strokeLinecap="round" />
          </svg>
          <div
            data-flow-fallback
            aria-hidden
            className="absolute top-0 bottom-0 left-6 border-l-4 border-dotted border-kq-white/70 lg:left-1/2"
          />
          <ShieldToken />

          <ol className="relative flex flex-col gap-14 sm:gap-20 lg:gap-8">
            {FLOW_STOPS.map((stop, i) => {
              const right = i % 2 === 1;
              return (
                <li
                  key={stop.key}
                  data-flow-stop
                  className={cn("relative pl-16 lg:w-1/2 lg:pl-0", right ? "lg:ml-auto lg:pl-20" : "lg:pr-20")}
                >
                  <span
                    data-flow-anchor
                    aria-hidden
                    className={cn(
                      "absolute top-8 left-6 size-5 -translate-x-1/2 rounded-full border-4 border-kq-navy bg-kq-white transition-colors duration-300",
                      "in-[.is-reached]:bg-kq-sun",
                      right ? "lg:left-0" : "lg:right-0 lg:left-auto lg:translate-x-1/2",
                    )}
                  />
                  <article
                    data-flow-card
                    className={cn(
                      "relative rounded-panel bg-kq-white p-6 text-kq-ink shadow-chunk sm:p-8",
                      right ? "lg:rotate-1" : "lg:-rotate-1",
                    )}
                  >
                    <div className="flex items-center gap-4">
                      <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-kq-blue-100 text-kq-navy transition-colors duration-300 in-[.is-reached]:bg-kq-coral in-[.is-reached]:text-kq-white">
                        {ICONS[stop.icon]}
                      </span>
                      <div>
                        <p className="font-poster text-2xl leading-none text-kq-coral-700">0{i + 1}</p>
                        <h3 className="font-brand text-h3 font-semibold text-kq-navy">{stop.title}</h3>
                      </div>
                    </div>
                    <p className="mt-4 text-body font-medium text-kq-ink/80">{stop.body}</p>
                  </article>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </FlowMotion>
  );
}
