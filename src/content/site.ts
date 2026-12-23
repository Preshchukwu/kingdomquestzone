/** Site-wide links. TODO(owner): confirm each social URL for @kingdomquestzone. */
export const SOCIALS = [
  { key: "instagram", label: "Instagram", href: "https://www.instagram.com/kingdomquestzone" },
  { key: "tiktok", label: "TikTok", href: "https://www.tiktok.com/@kingdomquestzone" },
  { key: "youtube", label: "YouTube", href: "https://www.youtube.com/@kingdomquestzone" },
] as const;

export type NavItem = { href: string; label: string };

/** Main menu (header + mobile menu). "Book us" is the separate call-to-action button. */
export const NAV: readonly NavItem[] = [
  { href: "/games", label: "Games" },
  { href: "/shop", label: "Shop" },
  { href: "/how-to-order", label: "How to order" },
  { href: "/about", label: "About" },
];

export const BOOK_HREF = "/events";

/**
 * WhatsApp number that receives bookings and chat (the manager's, +234 818 817 1047):
 * country code + number, digits only. One number on purpose, so customers never wonder which to use.
 */
export const WHATSAPP_NUMBER = "2348188171047";
/** True only while WHATSAPP_NUMBER is the old 2340000000000 stand-in. */
export const WHATSAPP_IS_PLACEHOLDER = (WHATSAPP_NUMBER as string) === "2340000000000";

export const FOOTER_COLUMNS: readonly { title: string; links: readonly NavItem[] }[] = [
  {
    title: "Explore",
    links: [
      { href: "/", label: "Home" },
      { href: "/about", label: "About us" },
      { href: "/games", label: "Our games" },
      { href: "/play", label: "My games" },
    ],
  },
  {
    title: "Bookings",
    links: [
      { href: "/events", label: "Book an event" },
      { href: "/events#planner", label: "Plan your party" },
      { href: "/events#faq", label: "Booking questions" },
    ],
  },
  {
    title: "Shop",
    links: [
      { href: "/shop", label: "All products" },
      { href: "/how-to-order", label: "How to order" },
      { href: "/cart", label: "Your cart" },
      { href: "/account", label: "Your account" },
    ],
  },
];
