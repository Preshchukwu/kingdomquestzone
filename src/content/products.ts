/**
 * Homepage shop preview. The real catalogue (and prices) comes from the `products` table in the
 * shop phase. TODO(owner): prices for each product, and what the bundle contains.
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
  },
  {
    slug: "spirit-quest-digital",
    name: "Spirit Quest e-version",
    kind: "digital",
    tagline: "The full deck on your phone or TV.",
    features: ["Pass-the-phone or TV mode", "Grace & Judgement Day built in", "Play instantly after purchase"],
    priceMinor: null,
    visual: "tod-digital",
  },
  {
    slug: "kingdom-match-digital",
    name: "Kingdom Match",
    kind: "digital",
    tagline: "The verse memory game, solo or with friends.",
    features: ["Solo: beat your moves & time", "Local multiplayer scoring", "Reveal each verse as you match"],
    priceMinor: null,
    visual: "match-digital",
  },
  {
    slug: "kingdom-bundle",
    name: "The Kingdom Bundle",
    kind: "bundle",
    tagline: "Everything for the ultimate game night.",
    features: ["Physical deck + both e-versions", "TODO(owner): confirm contents", "Best value"],
    priceMinor: null,
    visual: "bundle",
  },
];
