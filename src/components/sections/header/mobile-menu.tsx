"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, ShoppingBag, UserRound, X } from "lucide-react";
import { useRef } from "react";

import { ButtonLink } from "@/components/ui/button";
import { InstagramIcon, TikTokIcon, YouTubeIcon } from "@/components/ui/brand-icons";
import { Sparkle } from "@/components/ui/glyphs";
import { Wordmark } from "@/components/ui/wordmark";
import { BOOK_HREF, NAV, SOCIALS } from "@/content/site";
import { cn } from "@/lib/cn";
import { isActive } from "./nav-links";

const ICONS = { instagram: InstagramIcon, tiktok: TikTokIcon, youtube: YouTubeIcon } as const;

/**
 * Full-screen menu below lg. Uses a native modal <dialog>: focus is trapped, Escape closes it,
 * the page behind is inert, and focus returns to the menu button on close, with no extra JS.
 */
export function MobileMenu() {
  const dialog = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();
  const open = () => dialog.current?.showModal();
  const close = () => dialog.current?.close();

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-label="Open menu"
        aria-haspopup="dialog"
        className="grid size-11 place-items-center rounded-full bg-kq-navy text-kq-white lg:hidden"
      >
        <Menu className="size-5" aria-hidden />
      </button>

      <dialog
        ref={dialog}
        aria-label="Menu"
        // Clicking the backdrop area (the dialog itself, not its content) closes it.
        onClick={(e) => e.target === e.currentTarget && close()}
        className="kq-menu m-0 h-dvh max-h-none w-full max-w-none bg-kq-navy p-0 text-kq-cream backdrop:bg-kq-navy-900/60"
      >
        <div className="mx-auto flex min-h-full max-w-xl flex-col px-5 pt-5 pb-8">
          <div className="flex items-center justify-between">
            <Link
              href="/"
              onClick={close}
              aria-label="Kingdom Quest Zone, home"
              className="flex items-center gap-2 font-brand text-lg font-bold text-kq-white"
            >
              <Sparkle className="size-4 text-kq-coral" />
              <Wordmark />
            </Link>
            <button
              type="button"
              onClick={close}
              aria-label="Close menu"
              className="grid size-11 place-items-center rounded-full bg-kq-white/10 text-kq-white hover:bg-kq-white/20"
            >
              <X className="size-5" aria-hidden />
            </button>
          </div>

          <ul className="mt-8 flex flex-col gap-1">
            {NAV.map((item, i) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href} className="kq-menu-item" style={{ animationDelay: `${60 + i * 45}ms` }}>
                  <Link
                    href={item.href}
                    onClick={close}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center justify-between rounded-2xl px-4 py-3 font-brand text-3xl font-bold transition-colors hover:bg-kq-white/10",
                      active ? "text-kq-blue" : "text-kq-white",
                    )}
                  >
                    {item.label}
                    <ArrowUpRight className="size-6 opacity-50" aria-hidden />
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="mt-6 grid grid-cols-2 gap-3">
            <Link
              href="/cart"
              onClick={close}
              className="flex min-h-12 items-center justify-center gap-2 rounded-pill bg-kq-white/10 font-brand font-semibold hover:bg-kq-white/20"
            >
              <ShoppingBag className="size-5" aria-hidden /> Cart
            </Link>
            <Link
              href="/account"
              onClick={close}
              className="flex min-h-12 items-center justify-center gap-2 rounded-pill bg-kq-white/10 font-brand font-semibold hover:bg-kq-white/20"
            >
              <UserRound className="size-5" aria-hidden /> Account
            </Link>
          </div>

          <div className="mt-auto pt-10">
            <ButtonLink href={BOOK_HREF} onClick={close} variant="buy" size="lg" className="w-full">
              Book us for your event
            </ButtonLink>
            <ul className="mt-6 flex justify-center gap-3" aria-label="Social media">
              {SOCIALS.map((s) => {
                const Icon = ICONS[s.key];
                return (
                  <li key={s.key}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${s.label}: @kingdomquestzone`}
                      className="grid size-11 place-items-center rounded-full bg-kq-white/10 text-kq-sky hover:bg-kq-blue hover:text-kq-navy"
                    >
                      <Icon className="size-5" />
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </dialog>
    </>
  );
}
