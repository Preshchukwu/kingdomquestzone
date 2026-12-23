import type { Metadata } from "next";
import { Gamepad2, LogOut, Package, Play, UserRound } from "lucide-react";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { Button, ButtonLink } from "@/components/ui/button";
import { GAMES } from "@/content/games";
import { formatMoney } from "@/lib/money";
import { signOut } from "@/server/auth/actions";
import { getSession } from "@/server/auth/session";
import type { OrderStatus } from "@/server/db/schema";
import { ownedGames, recentOrders } from "@/server/services/account";

export const metadata: Metadata = { title: "Your account", robots: { index: false } };

const STATUS_LABEL: Record<OrderStatus, string> = {
  pending: "Awaiting payment",
  paid: "Paid",
  fulfilled: "Complete",
  failed: "Payment failed",
  cancelled: "Cancelled",
  refunded: "Refunded",
  needs_review: "Being checked",
};

const dateFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });

/** Account page: signed-in only (proxy.ts redirects; this re-checks). Data streams in under Suspense. */
export default function AccountPage() {
  return (
    <section aria-labelledby="page-title" className="min-h-[70vh] bg-kq-cream">
      <div className="mx-auto max-w-[80rem] px-5 pt-28 pb-20 sm:pt-32 lg:px-10">
        <h1 id="page-title" className="font-brand text-h1 font-bold text-kq-navy">
          Your account
        </h1>
        <Suspense fallback={<AccountSkeleton />}>
          <AccountDetails />
        </Suspense>
      </div>
    </section>
  );
}

async function AccountDetails() {
  const session = await getSession();
  if (!session) redirect("/sign-in?next=/account");
  const [owned, orders] = await Promise.all([ownedGames(session.user.id), recentOrders(session.user.id)]);
  const ownedSet = new Set<string>(owned);
  const mine = GAMES.filter((g) => ownedSet.has(g.slug));

  return (
    <div className="mt-10 grid gap-6 lg:grid-cols-3">
      <section aria-labelledby="games-h" className="rounded-panel bg-kq-white p-6 shadow-chunk sm:p-8 lg:col-span-2">
        <h2 id="games-h" className="flex items-center gap-3 font-brand text-h3 font-bold text-kq-navy">
          <Gamepad2 className="size-6 text-kq-blue-700" aria-hidden /> My games
        </h2>
        {mine.length ? (
          <ul className="mt-5 space-y-3">
            {mine.map((g) => (
              <li
                key={g.slug}
                className="flex flex-wrap items-center justify-between gap-3 rounded-card bg-kq-cream px-4 py-3"
              >
                <span className="font-brand text-lg font-bold text-kq-navy">{g.name}</span>
                <ButtonLink href={`/play/${g.slug}`} variant="primary" icon={<Play className="size-4" />}>
                  Play
                </ButtonLink>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-body font-medium text-kq-ink/70">You don&apos;t own any e-versions yet.</p>
        )}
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
        <p className="mt-3 text-small font-semibold text-kq-sky uppercase">Signed in as</p>
        <p className="mt-1 font-medium break-all text-kq-white">{session.user.email}</p>
        <form action={signOut} className="mt-6">
          <Button
            type="submit"
            variant="ghost"
            className="border-kq-sky text-kq-sky hover:bg-kq-sky hover:text-kq-navy"
            icon={<LogOut className="size-5" />}
          >
            Sign out
          </Button>
        </form>
      </section>

      <section aria-labelledby="orders-h" className="rounded-panel bg-kq-white p-6 shadow-chunk sm:p-8 lg:col-span-3">
        <h2 id="orders-h" className="flex items-center gap-3 font-brand text-h3 font-bold text-kq-navy">
          <Package className="size-6 text-kq-coral" aria-hidden /> Orders
        </h2>
        {orders.length ? (
          <ul className="mt-5 divide-y divide-kq-navy/10">
            {orders.map((o) => (
              <li key={o.txRef} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-3">
                <span className="font-medium text-kq-ink/80">{dateFmt.format(o.createdAt)}</span>
                <span className="font-brand font-semibold text-kq-navy">{STATUS_LABEL[o.status]}</span>
                <span className="font-poster text-xl text-kq-navy">{formatMoney(o.totalMinor, "NGN")}</span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-6 rounded-card border-2 border-dashed border-kq-navy/15 p-8 text-center">
            <p className="font-brand text-lg font-semibold text-kq-navy">No orders yet.</p>
            <p className="mt-1 text-small font-medium text-kq-ink/65">
              When you buy the deck, you&apos;ll see its delivery status here.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}

function AccountSkeleton() {
  return (
    <div className="mt-10 grid gap-6 lg:grid-cols-3" aria-hidden>
      <div className="h-56 animate-pulse rounded-panel bg-kq-white/70 lg:col-span-2 motion-reduce:animate-none" />
      <div className="h-56 animate-pulse rounded-panel bg-kq-navy/20 motion-reduce:animate-none" />
      <div className="h-40 animate-pulse rounded-panel bg-kq-white/70 lg:col-span-3 motion-reduce:animate-none" />
    </div>
  );
}
