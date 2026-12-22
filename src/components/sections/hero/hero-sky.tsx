import { Sparkle } from "@/components/ui/glyphs";

/**
 * "Camera drop-in from a starry navy sky" (design-system §9.1). A night-sky curtain that HeroMotion
 * lifts away on load, so it feels like descending from the stars into the blue party world.
 * Only rendered while hide-then-reveal motion is active; otherwise display:none.
 * Star positions are fixed (no Math.random during render: it would break prerendering).
 */
const STARS: readonly [number, number, number][] = [
  [6, 12, 2],
  [14, 38, 1],
  [22, 8, 3],
  [31, 54, 1],
  [38, 22, 2],
  [47, 70, 1],
  [52, 10, 2],
  [61, 42, 3],
  [68, 18, 1],
  [74, 63, 2],
  [82, 30, 1],
  [89, 9, 2],
  [94, 48, 1],
  [9, 66, 1],
  [27, 82, 2],
  [43, 92, 1],
  [57, 80, 1],
  [71, 88, 2],
  [86, 76, 1],
  [18, 58, 2],
  [35, 36, 1],
  [64, 26, 1],
  [78, 44, 2],
  [3, 88, 1],
];

const SPARKLES: readonly [number, number, string][] = [
  [12, 24, "size-4"],
  [44, 16, "size-3"],
  [70, 34, "size-5"],
  [88, 62, "size-3"],
  [26, 70, "size-3"],
];

export function HeroSky() {
  return (
    <div
      data-hero-sky
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-0 -bottom-24 z-30 [mask-image:linear-gradient(to_bottom,black_calc(100%-6rem),transparent)] bg-[linear-gradient(to_bottom,var(--color-kq-navy-900)_0%,var(--color-kq-navy)_62%,var(--color-kq-blue-700)_88%,var(--color-kq-blue)_100%)] [html:not(.js-motion)_&]:hidden"
    >
      <div data-hero-stars className="absolute inset-0">
        {STARS.map(([x, y, s], i) => (
          <span
            key={i}
            className="absolute rounded-full bg-kq-white"
            style={{ left: `${x}%`, top: `${y}%`, width: s + 1, height: s + 1, opacity: 0.35 + s * 0.2 }}
          />
        ))}
        {SPARKLES.map(([x, y, size], i) => (
          <Sparkle key={i} className={`absolute text-kq-sun ${size}`} style={{ left: `${x}%`, top: `${y}%` }} />
        ))}
      </div>
    </div>
  );
}
