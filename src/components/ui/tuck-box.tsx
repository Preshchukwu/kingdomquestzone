import type { CSSProperties } from "react";

import { cn } from "@/lib/cn";
import { KqCard } from "./kq-card";

/**
 * CSS-3D tuck box for the physical deck (design-system §9.7). Rotates on hover/focus of the
 * nearest `.group`; a slow idle sway otherwise. Static under reduced motion.
 */
export function TuckBox({ className }: { className?: string }) {
  const size = { "--w": "9.5rem", "--h": "13.3rem", "--d": "2.6rem" } as CSSProperties;
  const face = "absolute left-1/2 top-1/2 [backface-visibility:hidden]";
  return (
    <div className={cn("grid place-items-center [perspective:900px]", className)} style={size} aria-hidden>
      <div className="relative h-[var(--h)] w-[var(--w)] kq-sway transition-transform duration-700 ease-[var(--ease-enter)] [transform-style:preserve-3d] group-hover:[animation:none] group-hover:[transform:rotateY(-38deg)_rotateX(8deg)] group-focus-within:[animation:none] group-focus-within:[transform:rotateY(-38deg)_rotateX(8deg)]">
        {/* front */}
        <div
          className={cn(
            face,
            "-mt-[calc(var(--h)/2)] -ml-[calc(var(--w)/2)] h-[var(--h)] w-[var(--w)] [transform:translateZ(calc(var(--d)/2))]",
          )}
        >
          <KqCard variant="back" className="drop-shadow-none" />
        </div>
        {/* back */}
        <div
          className={cn(
            face,
            "-mt-[calc(var(--h)/2)] -ml-[calc(var(--w)/2)] grid h-[var(--h)] w-[var(--w)] place-items-center rounded-[14px] bg-kq-navy p-4 text-center [transform:rotateY(180deg)_translateZ(calc(var(--d)/2))]",
          )}
        >
          <p className="font-brand text-xs font-semibold text-kq-sky">
            A merry heart doeth good like a medicine. Proverbs 17:22
          </p>
        </div>
        {/* right side */}
        <div
          className={cn(
            face,
            "-mt-[calc(var(--h)/2)] -ml-[calc(var(--d)/2)] grid h-[var(--h)] w-[var(--d)] place-items-center bg-kq-blue-700 [transform:rotateY(90deg)_translateZ(calc(var(--w)/2))]",
          )}
        >
          <span className="rotate-90 font-brand text-[0.6rem] font-bold tracking-[0.2em] whitespace-nowrap text-kq-white uppercase">
            Spirit Quest
          </span>
        </div>
        {/* left side */}
        <div
          className={cn(
            face,
            "-mt-[calc(var(--h)/2)] -ml-[calc(var(--d)/2)] h-[var(--h)] w-[var(--d)] bg-kq-blue-700 [transform:rotateY(-90deg)_translateZ(calc(var(--w)/2))]",
          )}
        />
        {/* top */}
        <div
          className={cn(
            face,
            "-mt-[calc(var(--d)/2)] -ml-[calc(var(--w)/2)] h-[var(--d)] w-[var(--w)] bg-kq-blue [transform:rotateX(90deg)_translateZ(calc(var(--h)/2))]",
          )}
        />
        {/* bottom */}
        <div
          className={cn(
            face,
            "-mt-[calc(var(--d)/2)] -ml-[calc(var(--w)/2)] h-[var(--d)] w-[var(--w)] bg-kq-navy [transform:rotateX(-90deg)_translateZ(calc(var(--h)/2))]",
          )}
        />
      </div>
    </div>
  );
}
