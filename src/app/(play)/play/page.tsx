import type { Metadata } from "next";
import { Smartphone, UserRound } from "lucide-react";
import { Suspense } from "react";

import { LibraryTile } from "@/components/games/library-tile";
import { ButtonLink } from "@/components/ui/button";
import { ContentPlaceholder } from "@/components/ui/content-placeholder";
import { GAMES } from "@/content/games";
import { GAMES_OPEN_FOR_TESTING } from "@/lib/game-access";
import { getSession } from "@/server/auth/session";
import { ownedGames } from "@/server/services/account";

export const metadata: Metadata = { title: "My games", robots: { index: false } };

/**
 * "My games" library. Signed in: games you own show Play (read from entitlements). While
 * GAMES_OPEN_FOR_TESTING is on, every game shows Play for everyone. Session-dependent parts stream under Suspense.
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
          <Suspense fallback={<div className="h-12 w-32" aria-hidden />}>
            <AccountButton />
          </Suspense>
        </div>

        {GAMES_OPEN_FOR_TESTING ? (
          <ContentPlaceholder dark title="games open for testing" className="mt-8">
            Both games show Play for everyone while the team tests. Turn this off in src/lib/game-access.ts before
            launch; then only games a person owns show Play.
          </ContentPlaceholder>
        ) : null}

        <Suspense fallback={<GameTiles owned={new Set()} />}>
          <OwnedGameTiles />
        </Suspense>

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

function GameTiles({ owned }: { owned: ReadonlySet<string> }) {
  return (
    <ul className="mt-10 grid gap-8 md:grid-cols-2">
      {GAMES.map((g, i) => (
        <li key={g.slug}>
          <LibraryTile game={g} owned={GAMES_OPEN_FOR_TESTING || owned.has(g.slug)} index={i} />
        </li>
      ))}
    </ul>
  );
}

async function OwnedGameTiles() {
  const session = await getSession();
  const owned = session ? new Set<string>(await ownedGames(session.user.id)) : new Set<string>();
  return <GameTiles owned={owned} />;
}

async function AccountButton() {
  const session = await getSession();
  return session ? (
    <ButtonLink href="/account" variant="primary" icon={<UserRound className="size-5" />}>
      My account
    </ButtonLink>
  ) : (
    <ButtonLink href="/sign-in?next=/play" variant="primary">
      Sign in
    </ButtonLink>
  );
}
