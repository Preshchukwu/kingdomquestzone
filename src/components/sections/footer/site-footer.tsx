import Link from "next/link";

import { InstagramIcon, TikTokIcon, YouTubeIcon } from "@/components/ui/brand-icons";
import { Sparkle } from "@/components/ui/glyphs";
import { PatternBand } from "@/components/ui/pattern-band";
import { NAV, SOCIALS } from "@/content/site";
import { ScatterWordmark } from "./scatter-wordmark";

const ICONS = { instagram: InstagramIcon, tiktok: TikTokIcon, youtube: YouTubeIcon } as const;

const COLUMNS = [
  { title: "Explore", links: NAV },
  {
    title: "Bookings",
    links: [
      { href: "/events", label: "Book an event" },
      { href: "/#plan", label: "Plan your party" },
      { href: "/#book", label: "Why Kingdom Quest" },
    ],
  },
  {
    title: "Games",
    links: [
      { href: "/#cards", label: "Truth or Dare: Spirit Quest" },
      { href: "/#play", label: "Kingdom Match" },
      { href: "/#shop", label: "Shop the deck" },
    ],
  },
] as const;

/** Homepage §10 footer (design-system §9.10). */
export function SiteFooter() {
  return (
    <footer className="bg-kq-navy-900 text-kq-cream">
      <PatternBand variant="wave" drift className="bg-heritage-deep" height={56} />
      <div className="mx-auto max-w-[80rem] px-5 pt-16 lg:px-10">
        <div className="grid gap-12 md:grid-cols-[1.3fr_repeat(3,1fr)]">
          <div>
            <p className="flex items-center gap-2 font-brand text-2xl font-bold">
              <Sparkle className="size-5 text-kq-coral" />
              Kingdom<span className="text-kq-teal">Quest</span>
              <span className="text-kq-blue">Zone</span>
            </p>
            <p className="mt-4 max-w-xs text-body font-medium text-kq-cream/70">
              Clean, God-honouring party games, live at your event or at home.
            </p>
            <ul className="mt-6 flex gap-3" aria-label="Social media">
              {SOCIALS.map((s) => {
                const Icon = ICONS[s.key];
                return (
                  <li key={s.key}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${s.label}: @kingdomquestzone`}
                      className="grid size-11 place-items-center rounded-full bg-kq-navy text-kq-sky transition-colors hover:bg-kq-blue hover:text-kq-navy"
                    >
                      <Icon className="size-5" />
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
          {COLUMNS.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <p className="font-brand text-eyebrow font-semibold text-kq-sky uppercase">{col.title}</p>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.href + l.label}>
                    <Link href={l.href} className="font-medium text-kq-cream/85 transition-colors hover:text-kq-white">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>

      <div className="mt-14 overflow-hidden">
        <ScatterWordmark />
      </div>

      <div className="mx-auto flex max-w-[80rem] flex-wrap items-center justify-between gap-4 px-5 py-8 text-small text-kq-cream/55 lg:px-10">
        <p>© Kingdom Quest Zone. @kingdomquestzone</p>
        <p className="font-brand font-semibold text-kq-sky">See you at the next party ✦</p>
      </div>
    </footer>
  );
}
