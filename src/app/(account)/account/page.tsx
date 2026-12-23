import type { Metadata } from "next";
import { Gamepad2, Package, UserRound } from "lucide-react";

import { ButtonLink } from "@/components/ui/button";
import { ContentPlaceholder } from "@/components/ui/content-placeholder";

export const metadata: Metadata = { title: "Your account", robots: { index: false } };

/**
 * Account page (orders + owned games). Becomes dynamic and auth-guarded in the data-layer phase.
 * UI phase: shows the empty states a brand-new customer would see.
 */
export default function AccountPage() {
  return (
    <section aria-labelledby="page-title" className="min-h-[70vh] bg-kq-cream">
      <div className="mx-auto max-w-[80rem] px-5 pt-28 pb-20 sm:pt-32 lg:px-10">
        <h1 id="page-title" className="font-brand text-h1 font-bold text-kq-navy">
          Your account
        </h1>
        <ContentPlaceholder title="sign-in not connected" className="mt-6">
          This is how the account page will look for a new customer. Real orders and games appear once accounts work.
        </ContentPlaceholder>

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          <section
            aria-labelledby="games-h"
            className="rounded-panel bg-kq-white p-6 shadow-chunk sm:p-8 lg:col-span-2"
          >
            <h2 id="games-h" className="flex items-center gap-3 font-brand text-h3 font-bold text-kq-navy">
              <Gamepad2 className="size-6 text-kq-blue-700" aria-hidden /> My games
            </h2>
            <p className="mt-3 text-body font-medium text-kq-ink/70">You don&apos;t own any e-versions yet.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink href="/play" variant="primary">
                Open my games
              </ButtonLink>
              <ButtonLink href="/shop" variant="ghost">
                Shop games
              </ButtonLink>
            </div>
          </section>

          <section aria-labelledby="profile-h" className="rounded-panel bg-kq-navy p-6 text-kq-cream sm:p-8">
            <h2 id="profile-h" className="flex items-center gap-3 font-brand text-h3 font-bold text-kq-white">
              <UserRound className="size-6 text-kq-sun" aria-hidden /> Profile
            </h2>
            <p className="mt-3 text-body font-medium text-kq-cream/75">Sign in to see your details.</p>
            <div className="mt-6">
              <ButtonLink href="/sign-in?next=/account" variant="primary">
                Sign in
              </ButtonLink>
            </div>
          </section>

          <section
            aria-labelledby="orders-h"
            className="rounded-panel bg-kq-white p-6 shadow-chunk sm:p-8 lg:col-span-3"
          >
            <h2 id="orders-h" className="flex items-center gap-3 font-brand text-h3 font-bold text-kq-navy">
              <Package className="size-6 text-kq-coral" aria-hidden /> Orders
            </h2>
            <div className="mt-6 rounded-card border-2 border-dashed border-kq-navy/15 p-8 text-center">
              <p className="font-brand text-lg font-semibold text-kq-navy">No orders yet.</p>
              <p className="mt-1 text-small font-medium text-kq-ink/65">
                When you buy the deck, you&apos;ll see its delivery status here.
              </p>
            </div>
          </section>
        </div>
      </div>
    </section>
  );
}
