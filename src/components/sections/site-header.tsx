import Link from "next/link";
import { ShoppingBag, UserRound } from "lucide-react";

import { ButtonLink } from "@/components/ui/button";
import { Sparkle } from "@/components/ui/glyphs";
import { Wordmark } from "@/components/ui/wordmark";
import { BOOK_HREF } from "@/content/site";
import { MobileMenu } from "./header/mobile-menu";
import { NavLinks } from "./header/nav-links";

/**
 * Floating pill header (Playgrid-style). Desktop (lg+): every page link + cart + "Book us".
 * Below lg: logo, "Book us" and a menu button that opens a full-screen menu.
 * TODO(owner): swap the text mark for the vector logo.
 */
export function SiteHeader() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-4">
      <nav
        aria-label="Main"
        className="mx-auto flex max-w-[80rem] items-center gap-2 rounded-pill bg-kq-white/90 py-2 pr-2 pl-5 shadow-[0_10px_30px_-12px_rgb(4_49_74/0.35)] backdrop-blur sm:gap-3"
      >
        <Link
          href="/"
          className="mr-auto flex items-center gap-2 font-brand font-bold leading-none text-kq-navy"
          aria-label="Kingdom Quest Zone, home"
        >
          <Sparkle className="size-4 text-kq-coral" />
          <Wordmark className="text-base sm:text-lg" />
        </Link>
        <NavLinks className="mr-2 hidden lg:flex" />
        <Link
          href="/account"
          aria-label="Your account"
          className="hidden size-11 place-items-center rounded-full text-kq-navy transition-colors hover:bg-kq-blue-100 sm:grid"
        >
          <UserRound className="size-5" aria-hidden />
        </Link>
        <Link
          href="/cart"
          aria-label="Your cart"
          className="hidden size-11 place-items-center rounded-full text-kq-navy transition-colors hover:bg-kq-blue-100 sm:grid"
        >
          <ShoppingBag className="size-5" aria-hidden />
        </Link>
        <ButtonLink href={BOOK_HREF} variant="buy" className="min-h-11 px-4 text-sm sm:px-5 sm:text-base">
          Book us
        </ButtonLink>
        <MobileMenu />
      </nav>
    </header>
  );
}
