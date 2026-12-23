import type { Metadata } from "next";

import { TruthOrDareGame } from "@/components/game/truth-or-dare/tod-game";
import { ButtonLink } from "@/components/ui/button";
import { GAMES_OPEN_FOR_TESTING } from "@/lib/game-access";

export const metadata: Metadata = { title: "Truth or Dare: Spirit Quest", robots: { index: false } };

/**
 * Full Truth or Dare party mode. Architecture §3: dynamic + entitlement-checked, deck from the API.
 * Open to everyone while GAMES_OPEN_FOR_TESTING is on (team testing); locked with "coming soon" when it is off.
 */
export default function TruthOrDarePage() {
  if (!GAMES_OPEN_FOR_TESTING) {
    return (
      <div className="grid min-h-dvh place-items-center px-5 text-center">
        <div>
          <h1 className="font-brand text-h1 font-bold text-kq-white">Truth or Dare: Spirit Quest</h1>
          <p className="mt-3 text-lead font-medium text-kq-cream/75">The full party mode is coming soon.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <ButtonLink href="/games/truth-or-dare#demo" variant="primary">
              Draw a free card
            </ButtonLink>
            <ButtonLink href="/shop/spirit-quest-digital" variant="buy">
              Get the full game
            </ButtonLink>
          </div>
        </div>
      </div>
    );
  }
  return <TruthOrDareGame />;
}
