import type { ReactNode } from "react";

import { SHOW_PLACEHOLDERS } from "@/lib/placeholders";
import { cn } from "@/lib/cn";

/**
 * Clearly marked TODO(content) slot for real content we don't have yet (story, team, photos).
 * Renders NOTHING in production (AGENTS.md: never ship placeholders or fake social proof).
 */
export function ContentPlaceholder({
  title,
  children,
  className,
  dark = false,
}: {
  title: string;
  children?: ReactNode;
  className?: string;
  dark?: boolean;
}) {
  if (!SHOW_PLACEHOLDERS) return null;
  return (
    <div
      className={cn(
        "rounded-panel border-[3px] border-dashed p-6 text-center sm:p-8",
        dark
          ? "border-kq-cream/30 bg-[repeating-linear-gradient(45deg,transparent_0_14px,rgb(255_255_255/0.04)_14px_28px)] text-kq-cream/75"
          : "border-kq-navy/25 bg-[repeating-linear-gradient(45deg,transparent_0_14px,rgb(4_49_74/0.04)_14px_28px)] text-kq-ink/70",
        className,
      )}
    >
      <p className={cn("font-brand text-lg font-bold", dark ? "text-kq-white" : "text-kq-navy")}>
        TODO(content): {title}
      </p>
      {children ? <div className="mx-auto mt-2 max-w-xl text-small font-medium">{children}</div> : null}
    </div>
  );
}
