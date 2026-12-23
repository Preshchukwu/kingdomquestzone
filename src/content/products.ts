/**
 * Homepage shop preview. The real catalogue (and prices) comes from the `products` table in the
 * shop phase. TODO(owner): prices for each product, what the bundle contains, and approve all
 * product-page copy (descriptions, "included" lists, player counts and ages are DRAFT guesses).
 */
export type ShopProduct = {
  slug: string;
  name: string;
  kind: "physical" | "digital" | "bundle";
  tagline: string;
  features: readonly string[];
  /** Integer kobo; null = price not confirmed yet ("Coming soon"). */
  priceMinor: number | null;
  visual: "tuck-box" | "tod-digital" | "match-digital" | "bundle";
  /** Product page copy. DRAFT: TODO(owner) approve. */
  description: string;
  included: readonly string[];
  /** Short facts table on the product page. */
  facts: readonly { label: string; value: string }[];
  /** The game this unlocks or relates to (for "Try the demo" links). */
  game: "truth-or-dare" | "kingdom-match" | null;
};

export const SHOP_PRODUCTS: readonly ShopProduct[] = [
  {
    slug: "spirit-quest-deck",
    name: "Truth or Dare: Spirit Quest",
    kind: "physical",
    tagline: "The 40-card party deck in a tuck box.",
    features: ["15 Truth · 15 Dare · 8 Trivia", "Grace + Judgement Day cards", "Delivered to your door"],
    priceMinor: null,
    visual: "tuck-box",
    description:
      "The original Kingdom Quest party deck. Forty cards of honest questions, hilarious dares and Bible trivia, all clean, all encouraging. Perfect for youth meetings, birthdays and family nights.",
    included: [
      "40 cards: 15 Truth, 15 Dare, 8 Trivia",
      "1 Grace card and 1 Judgement Day card",
      "Tuck box with Proverbs 17:22",
    ],
    facts: [
      { label: "Players", value: "3 or more" },
      { label: "Ages", value: "Teens and up" },
      { label: "Delivery", value: "TODO(owner): zones and times" },
    ],
    game: "truth-or-dare",
  },
  {
    slug: "spirit-quest-digital",
    name: "Spirit Quest e-version",
    kind: "digital",
    tagline: "The full deck on your phone or TV.",
    features: ["Pass-the-phone or TV mode", "Grace & Judgement Day built in", "Play instantly after purchase"],
    priceMinor: null,
    visual: "tod-digital",
    description:
      "The full Spirit Quest deck on your screen. Pass one phone around the circle, or put it on the TV so everyone sees the card. Grace and Judgement Day work automatically.",
    included: [
      "The full 40-card deck",
      "Pass-the-phone and TV mode",
      "Grace: peek at the next 5 and choose",
      "Judgement Day: hand a card to anyone",
    ],
    facts: [
      { label: "Plays on", value: "Any phone, tablet, laptop or TV browser" },
      { label: "Access", value: "Buy once, play forever" },
      { label: "Install", value: "Add to Home screen, no app store" },
    ],
    game: "truth-or-dare",
  },
  {
    slug: "kingdom-match-digital",
    name: "Kingdom Match",
    kind: "digital",
    tagline: "The verse memory game, solo or with friends.",
    features: ["Solo: beat your moves & time", "Local multiplayer scoring", "Reveal each verse as you match"],
    priceMinor: null,
    visual: "match-digital",
    description:
      "Flip two cards, find the pair, reveal the verse. Kingdom Match is a memory game with African-pattern cards and Scripture you will remember long after the game ends.",
    included: [
      "More word and verse pairs than the demo",
      "Bigger boards for a real challenge",
      "Solo mode with moves and timer",
      "Local multiplayer with scores",
    ],
    facts: [
      { label: "Players", value: "1 to 4 (take turns)" },
      { label: "Access", value: "Buy once, play forever" },
      { label: "Install", value: "Add to Home screen, no app store" },
    ],
    game: "kingdom-match",
  },
  {
    slug: "kingdom-bundle",
    name: "The Kingdom Bundle",
    kind: "bundle",
    tagline: "Everything for the ultimate game night.",
    features: ["Physical deck + both e-versions", "TODO(owner): confirm contents", "Best value"],
    priceMinor: null,
    visual: "bundle",
    description:
      "Everything for the ultimate game night: the physical deck for the table and both e-versions for the screen. TODO(owner): confirm what the bundle contains.",
    included: ["Truth or Dare: Spirit Quest deck", "Spirit Quest e-version", "Kingdom Match e-version"],
    facts: [
      { label: "Best for", value: "Churches, youth groups, families" },
      { label: "Access", value: "Games unlock right after payment" },
      { label: "Delivery", value: "TODO(owner): zones and times" },
    ],
    game: null,
  },
];

export function findProduct(slug: string): ShopProduct | undefined {
  return SHOP_PRODUCTS.find((p) => p.slug === slug);
}

export const KIND_LABEL: Record<ShopProduct["kind"], string> = {
  physical: "Physical deck",
  digital: "Instant e-version",
  bundle: "Bundle",
};
