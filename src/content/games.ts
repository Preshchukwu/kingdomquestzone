/**
 * The two e-games, for /games and /games/[slug]. Rules follow AGENTS.md §1.
 * Marketing copy is DRAFT: TODO(owner) approve.
 */
export type GameInfo = {
  slug: "truth-or-dare" | "kingdom-match";
  name: string;
  tagline: string;
  summary: string;
  players: string;
  time: string;
  formats: readonly string[];
  howToPlay: readonly { title: string; body: string }[];
  /** Shop products for this game (slugs in products.ts). */
  productSlugs: readonly string[];
};

export const GAMES: readonly GameInfo[] = [
  {
    slug: "truth-or-dare",
    name: "Truth or Dare: Spirit Quest",
    tagline: "Honest questions. Holy laughter. Zero awkwardness.",
    summary:
      "The party classic, made clean and God-honouring. Draw a card and answer the Truth, do the Dare or crack the Trivia. Watch out for Grace and Judgement Day: they change everything.",
    players: "3 or more",
    time: "20 to 60 minutes",
    formats: ["Physical deck", "E-version (phone or TV)"],
    howToPlay: [
      { title: "Draw a card", body: "On your turn, draw the top card and read it out loud." },
      {
        title: "Truth, Dare or Trivia",
        body: "Answer honestly, do the dare, or answer the Bible question. Trivia answers stay hidden until revealed.",
      },
      {
        title: "Grace",
        body: "Look at the next 5 cards, choose any one and play it. The other 4 go back in the same order.",
      },
      { title: "Judgement Day", body: "Draw the next card and give it to any player you choose. They must play it!" },
    ],
    productSlugs: ["spirit-quest-deck", "spirit-quest-digital", "kingdom-bundle"],
  },
  {
    slug: "kingdom-match",
    name: "Kingdom Match",
    tagline: "Flip two. Find the pair. Remember the Word.",
    summary:
      "A memory-matching game of words and verses (Jesus, Faith, Grace, Favour, Jeremiah 29:11…) framed in African-pattern borders. Every pair you find reveals its verse.",
    players: "1 to 4",
    time: "5 to 15 minutes a round",
    formats: ["E-version only"],
    howToPlay: [
      { title: "Lay out the board", body: "All the cards start face down in a grid." },
      { title: "Flip two cards", body: "On your turn, turn over any two cards." },
      { title: "Match or miss", body: "A pair stays face up and shows its verse. A miss flips both back." },
      { title: "Win", body: "Solo: clear the board in the fewest moves and best time. Multiplayer: most pairs wins." },
    ],
    productSlugs: ["kingdom-match-digital", "kingdom-bundle"],
  },
];

export function findGame(slug: string): GameInfo | undefined {
  return GAMES.find((g) => g.slug === slug);
}
