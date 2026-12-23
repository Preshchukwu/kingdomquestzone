"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useSyncExternalStore } from "react";

import { lastPage } from "@/lib/last-page";

const noSubscribe = () => () => {};

/**
 * "Back" for the full-screen games: returns to the page the player came from, or to `fallback`
 * (the game's own page) when they arrived straight from a link. `confirmLeave` returns false to stay.
 */
export function GameBackLink({ fallback, confirmLeave }: { fallback: string; confirmLeave?: () => boolean }) {
  // Server render uses the fallback; the browser swaps in the remembered page after hydration.
  const href = useSyncExternalStore(
    noSubscribe,
    () => lastPage() ?? fallback,
    () => fallback,
  );

  return (
    <Link
      href={href}
      className="flex min-h-11 items-center gap-2 rounded-pill px-3 font-brand font-semibold text-kq-sky hover:bg-kq-white/10"
      onClick={(e) => {
        if (confirmLeave && !confirmLeave()) e.preventDefault();
      }}
    >
      <ArrowLeft className="size-5" aria-hidden /> <span className="hidden sm:inline">Back</span>
      <span className="sr-only sm:hidden">Back</span>
    </Link>
  );
}
