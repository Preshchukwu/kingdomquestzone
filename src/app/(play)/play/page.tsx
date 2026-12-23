import type { Metadata } from "next";
import { Smartphone } from "lucide-react";

import { LibraryTile } from "@/components/games/library-tile";
import { ButtonLink } from "@/components/ui/button";
import { ContentPlaceholder } from "@/components/ui/content-placeholder";
import { GAMES } from "@/content/games";
import { GAMES_OPEN_FOR_TESTING } from "@/lib/game-access";

export const metadata: Metadata = { title: "My games", robots: { index: false } };

/**
 * "My games" library (architecture §3: dynamic + auth-guarded once sign-in exists).
 * No accounts yet: while GAMES_OPEN_FOR_TESTING is on every game shows a Play button; otherwise none is owned.
 */
export default function PlayLibraryPage() {
  return (
    <section aria-labelledby="page-title" className="min-h-[70vh] bg-kq-navy-900 text-kq-cream">
      <div className="mx-auto max-w-[80rem] px-5 pt-28 pb-20 sm:pt-32 lg:px-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h1 id="page-title" className="font-brand text-h1 font-bold text-kq-white">
              My games
            </h1>
            <p className="mt-3 max-w-xl text-lead font-medium text-kq-cream/75">
              Everything you&apos;ve bought, ready to play on this device.
            </p>
          </div>
          <ButtonLink href="/sign-in?next=/play" variant="primary">
            Sign in
          </ButtonLink>
        </div>

        <ContentPlaceholder dark title="sign-in not connected" className="mt-8">
          {GAMES_OPEN_FOR_TESTING
            ? "Both games are open to everyone for team testing. Once accounts work, only games you own show a Play button."
            : "Once accounts work, games you own show a Play button here. For now every game shows as not owned."}
        </ContentPlaceholder>

        <ul className="mt-10 grid gap-8 md:grid-cols-2">
          {GAMES.map((g, i) => (
            <li key={g.slug}>
              <LibraryTile game={g} owned={GAMES_OPEN_FOR_TESTING} index={i} />
            </li>
          ))}
        </ul>

        <aside className="mt-12 flex gap-4 rounded-panel bg-kq-navy p-6 sm:p-8">
          <Smartphone className="size-8 shrink-0 text-kq-sun" aria-hidden />
          <div>
            <h2 className="font-brand text-h3 font-bold text-kq-white">Play it like an app</h2>
            <p className="mt-2 text-body font-medium text-kq-cream/75">
              On Android, open the browser menu (⋮) and tap <strong>Add to Home screen</strong>. On iPhone, tap Share
              and then <strong>Add to Home Screen</strong>. Your games open full screen with one tap.
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}
