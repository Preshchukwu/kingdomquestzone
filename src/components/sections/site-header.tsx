import Link from "next/link";

import { ButtonLink } from "@/components/ui/button";
import { Sparkle } from "@/components/ui/glyphs";
import { NAV } from "@/content/site";

/** Floating pill header (Playgrid-style). TODO(owner): swap the text mark for the vector logo. */
export function SiteHeader() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-4">
      <nav
        aria-label="Main"
        className="mx-auto flex max-w-[80rem] items-center gap-4 rounded-pill bg-kq-white/90 py-2 pr-2 pl-5 shadow-[0_10px_30px_-12px_rgb(4_49_74/0.35)] backdrop-blur"
      >
        <Link href="/" className="mr-auto flex items-center gap-2 font-brand font-bold leading-none text-kq-navy">
          <Sparkle className="size-4 text-kq-coral" />
          <span className="text-lg">
            Kingdom<span className="text-kq-teal">Quest</span>
            <span className="ml-1 text-kq-blue">Zone</span>
          </span>
        </Link>
        <ul className="hidden items-center gap-6 font-brand font-medium text-kq-navy md:flex">
          {NAV.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className="transition-colors hover:text-kq-blue-700">
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
        <ButtonLink href="/#book" variant="buy" className="min-h-11 px-5 text-sm sm:text-base">
          Book us
        </ButtonLink>
      </nav>
    </header>
  );
}
