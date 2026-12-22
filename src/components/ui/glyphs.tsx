import type { SVGProps } from "react";

/** Brand glyph vocabulary (design-system §3.4). Decorative: always aria-hidden. */

export function Sparkle(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M12 0c.6 5.6 3.4 9.4 12 12-8.6 2.6-11.4 6.4-12 12-.6-5.6-3.4-9.4-12-12C8.6 9.4 11.4 5.6 12 0Z" />
    </svg>
  );
}

export function Star(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="m12 1.5 2.6 6.9 7.4.4-5.8 4.6 2 7.1L12 16.5l-6.2 4 2-7.1L2 8.8l7.4-.4L12 1.5Z" />
    </svg>
  );
}

export function Dove(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 48 32" fill="currentColor" aria-hidden {...props}>
      <path d="M3 20c6 1 10-1 13-5 2-3 4-6 9-7-3 3-3 6-1 7 4-5 9-10 18-12-4 4-6 8-7 12 3 0 6 1 9 3-4 1-7 1-9 1-3 5-9 8-17 8-6 0-11-3-15-7Zm26-11c1 0 1.6-.6 1.6-1.4" />
    </svg>
  );
}

export function Burst(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 100 100" fill="currentColor" aria-hidden {...props}>
      <path d="M50 2 58 30 84 10 72 38 98 40 74 54 94 78 64 70 62 98 50 74 36 98 34 70 6 80 26 56 2 42 30 36 16 10 42 28Z" />
    </svg>
  );
}
