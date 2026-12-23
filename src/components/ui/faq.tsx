import { Plus } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

export type FaqItem = { q: string; a: ReactNode };

/** Accordion built on native <details>: keyboard, screen readers and no-JS all work for free. */
export function Faq({ items, dark = false }: { items: readonly FaqItem[]; dark?: boolean }) {
  return (
    <div
      className={cn(
        "divide-y rounded-panel",
        dark ? "divide-kq-cream/15 bg-kq-navy-900" : "divide-kq-navy/10 bg-kq-white",
      )}
    >
      {items.map((item) => (
        <details key={item.q} className="group px-5 sm:px-7">
          <summary
            className={cn(
              "flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-4 font-brand text-lg font-semibold [&::-webkit-details-marker]:hidden",
              dark ? "text-kq-white" : "text-kq-navy",
            )}
          >
            {item.q}
            <span
              aria-hidden
              className="grid size-9 shrink-0 place-items-center rounded-full bg-kq-blue text-kq-navy transition-transform duration-300 group-open:rotate-45 motion-reduce:transition-none"
            >
              <Plus className="size-5" />
            </span>
          </summary>
          <div className={cn("pb-5 text-body font-medium", dark ? "text-kq-cream/80" : "text-kq-ink/80")}>{item.a}</div>
        </details>
      ))}
    </div>
  );
}
