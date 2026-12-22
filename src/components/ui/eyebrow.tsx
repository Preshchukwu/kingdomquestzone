import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

/** Small uppercase label with a leading coloured square (Sonera / Playgrid pattern). */
export function Eyebrow({
  children,
  className,
  dot = "bg-kq-coral",
}: {
  children: ReactNode;
  className?: string;
  dot?: string;
}) {
  return (
    <p className={cn("inline-flex items-center gap-2 font-brand text-eyebrow font-semibold uppercase", className)}>
      <span className={cn("size-2.5 rounded-[3px]", dot)} aria-hidden />
      {children}
    </p>
  );
}
