import { useId, type CSSProperties } from "react";

import { cn } from "@/lib/cn";

/**
 * Heritage pattern bands from the Kingdom Match cards (design-system §3.2).
 * Tileable SVG patterns, never raster. Colours use heritage tokens via CSS variables.
 */
export type PatternVariant = "wave" | "zigzag" | "squares";

type Props = {
  variant?: PatternVariant;
  className?: string;
  /** Height in px of one tile row. */
  height?: number;
  /** Slow horizontal drift (pauses under reduced motion via global CSS). */
  drift?: boolean;
};

const c = (token: string) => `var(--color-${token})`;

function Tile({ variant }: { variant: PatternVariant }) {
  switch (variant) {
    case "wave":
      return (
        <>
          {[
            ["heritage-gold", 0],
            ["heritage-flame", 9],
            ["heritage-ember", 18],
          ].map(([color, dy]) => (
            <path
              key={color}
              d={`M0 ${30 + Number(dy)} C 25 ${10 + Number(dy)}, 50 ${10 + Number(dy)}, 75 ${30 + Number(dy)} S 125 ${50 + Number(dy)}, 150 ${30 + Number(dy)}`}
              fill="none"
              stroke={c(String(color))}
              strokeWidth={9}
            />
          ))}
          <circle cx={37} cy={6} r={5} fill={c("heritage-ember")} />
          <circle cx={112} cy={6} r={5} fill={c("heritage-ember")} />
          <circle cx={0} cy={72} r={5} fill={c("heritage-ember")} />
          <circle cx={75} cy={72} r={5} fill={c("heritage-ember")} />
          <circle cx={150} cy={72} r={5} fill={c("heritage-ember")} />
        </>
      );
    case "zigzag":
      return (
        <>
          <path d="M0 0 L37.5 40 L75 0 L112.5 40 L150 0" fill="none" stroke={c("heritage-flame")} strokeWidth={14} />
          <path d="M0 80 L37.5 40 L75 80 L112.5 40 L150 80" fill="none" stroke={c("heritage-flame")} strokeWidth={14} />
          <path d="M22 14 h31 l-15.5 16 z M97 14 h31 l-15.5 16 z" fill={c("heritage-gold")} />
          <path d="M22 66 h31 l-15.5 -16 z M97 66 h31 l-15.5 -16 z" fill={c("heritage-gold")} />
        </>
      );
    case "squares":
      return (
        <>
          {[0, 75].map((x) => (
            <g key={x}>
              <rect
                x={x + 6}
                y={14}
                width={62}
                height={52}
                rx={9}
                fill="none"
                stroke={c("heritage-ember")}
                strokeWidth={7}
              />
              <rect
                x={x + 22}
                y={28}
                width={30}
                height={24}
                rx={5}
                fill="none"
                stroke={c("heritage-gold")}
                strokeWidth={7}
              />
              <rect x={x + 33} y={37} width={8} height={6} rx={1} fill={c("kq-cream")} />
            </g>
          ))}
        </>
      );
  }
}

export function PatternBand({ variant = "wave", className, height = 56, drift = false }: Props) {
  const id = useId().replace(/:/g, "");
  const tileW = 150;
  const tileH = 80;
  const scale = height / tileH;

  return (
    <div aria-hidden className={cn("w-full overflow-hidden", className)} style={{ height }}>
      <svg
        className={cn("h-full w-[calc(100%+var(--tile))]", drift && "animate-drift")}
        style={{ "--tile": `${tileW * scale}px` } as CSSProperties}
        preserveAspectRatio="none"
      >
        <defs>
          <pattern
            id={`kq-pattern-${variant}-${id}`}
            width={tileW * scale}
            height={height}
            patternUnits="userSpaceOnUse"
          >
            <g transform={`scale(${scale})`}>
              <Tile variant={variant} />
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#kq-pattern-${variant}-${id})`} />
      </svg>
    </div>
  );
}
