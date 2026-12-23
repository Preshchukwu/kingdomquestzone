import type { Metadata } from "next";

import { KingdomMatchGame } from "@/components/game/kingdom-match/kingdom-match-game";
import { ButtonLink } from "@/components/ui/button";
import { GAMES_OPEN_FOR_TESTING } from "@/lib/game-access";

export const metadata: Metadata = { title: "Kingdom Match", robots: { index: false } };

/**
 * Full Kingdom Match. Architecture §3: dynamic + entitlement-checked, with the deck fetched from
 * the API. Open to everyone while GAMES_OPEN_FOR_TESTING is on (team testing); locked with "coming soon" when off.
 */
export default function KingdomMatchPage() {
  if (!GAMES_OPEN_FOR_TESTING) {
    return (
      <div className="grid min-h-dvh place-items-center px-5 text-center">
        <div>
          <h1 className="font-brand text-h1 font-bold text-kq-white">Kingdom Match</h1>
          <p className="mt-3 text-lead font-medium text-kq-cream/75">The full game is coming soon.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <ButtonLink href="/games/kingdom-match#demo" variant="primary">
              Play the free demo
            </ButtonLink>
            <ButtonLink href="/shop/kingdom-match-digital" variant="buy">
              Get the full game
            </ButtonLink>
          </div>
        </div>
      </div>
    );
  }
  return <KingdomMatchGame />;
}
