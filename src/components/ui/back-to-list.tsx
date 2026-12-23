import { ArrowLeft } from "lucide-react";
import Link from "next/link";

import { cn } from "@/lib/cn";

/** "← All games" style link at the top of a detail page. Thumb-sized tap area, colour from the page. */
export function BackToList({ href, label, className }: { href: string; label: string; className?: string }) {
  return (
    <Link
      href={href}
      className={cn(
        "group -ml-3 flex min-h-11 w-fit items-center gap-2 rounded-pill px-3 font-brand text-sm font-semibold",
        "transition-colors hover:bg-current/10",
        className,
      )}
    >
      <ArrowLeft
        className="size-4 transition-transform group-hover:-translate-x-0.5 motion-reduce:transition-none"
        aria-hidden
      />
      {label}
    </Link>
  );
}
