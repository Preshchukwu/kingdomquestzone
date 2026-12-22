import type { CSSProperties } from "react";

import type { MatchPalette, MatchPattern } from "@/content/kingdom-match-sample";
import { cn } from "@/lib/cn";
import { Dove } from "./glyphs";
import { PatternBand } from "./pattern-band";

const PALETTES: Record<MatchPalette, { bg: string; text: string }> = {
  cocoa: { bg: "bg-heritage-cocoa", text: "text-heritage-gold" },
  indigo: { bg: "bg-heritage-indigo", text: "text-kq-cream" },
  deep: { bg: "bg-heritage-deep", text: "text-heritage-gold" },
  wine: { bg: "bg-heritage-wine", text: "text-kq-cream" },
  rust: { bg: "bg-heritage-rust", text: "text-heritage-cocoa" },
  flame: { bg: "bg-heritage-flame", text: "text-heritage-cocoa" },
};

/** Face of a Kingdom Match card (design-system §5): heritage palette, pattern bands, Anton word. */
export function MatchCardFace({
  word,
  pattern,
  palette,
  className,
}: {
  word: string;
  pattern: MatchPattern;
  palette: MatchPalette;
  className?: string;
}) {
  const p = PALETTES[palette];
  // Long words ("Breakthrough", "Jeremiah 29:11") shrink to fit the card width.
  const fontSize: CSSProperties = { fontSize: `${Math.min(24, 170 / word.length)}cqi` };
  return (
    <div
      className={cn(
        "flex size-full flex-col overflow-hidden rounded-[8%/6%] ring-2 ring-kq-cream/70 ring-inset [container-type:inline-size]",
        p.bg,
        className,
      )}
    >
      <PatternBand variant={pattern} height={14} className="shrink-0 opacity-95" />
      <div className="grid flex-1 place-items-center px-[8%]">
        <span className={cn("text-center font-poster leading-[0.95] uppercase", p.text)} style={fontSize}>
          {word}
        </span>
      </div>
      <PatternBand variant={pattern} height={14} className="shrink-0 rotate-180 opacity-95" />
    </div>
  );
}

/** Face-down state: navy back with a dove mark. */
export function MatchCardBack({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative grid size-full place-items-center overflow-hidden rounded-[8%/6%] bg-kq-navy [container-type:inline-size]",
        className,
      )}
    >
      <div className="absolute inset-[7%] rounded-[6%/4%] border-2 border-dashed border-kq-blue/70" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgb(0_163_255/0.35),transparent_60%)]" />
      <div className="relative flex flex-col items-center gap-[6cqi]">
        <Dove className="w-[42cqi] text-kq-blue" />
        <span className="font-brand text-[11cqi] font-bold tracking-[0.15em] text-kq-sky">KQ</span>
      </div>
    </div>
  );
}
