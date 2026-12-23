import { MATCH_SAMPLE_PAIRS, type MatchPair } from "./kingdom-match-sample";

/**
 * Kingdom Match full deck: PREVIEW ONLY. In the shop phase the full deck moves to the database and
 * is fetched from /api/games/kingdom-match/deck after an entitlement check (architecture.md §3).
 *
 * Words from the real cards in docs/brand/: Jesus, Faith, Grace, Favour, Breakthrough,
 * Jeremiah 29:11, Matthew 5:14. The rest are DRAFT picks so the bigger boards can be tried:
 * TODO(owner): send the full word/verse list. All verse text is KJV (public domain).
 */
const EXTRA_PAIRS: readonly MatchPair[] = [
  {
    id: "matt-5-14",
    word: "Matthew 5:14",
    reference: "Matthew 5:14",
    verse: "Ye are the light of the world. A city that is set on an hill cannot be hid.",
    pattern: "wave",
    palette: "deep",
  },
  {
    id: "love",
    word: "Love",
    reference: "1 John 4:8",
    verse: "He that loveth not knoweth not God; for God is love.",
    pattern: "squares",
    palette: "wine",
  },
  {
    id: "peace",
    word: "Peace",
    reference: "John 14:27",
    verse:
      "Peace I leave with you, my peace I give unto you: not as the world giveth, give I unto you. Let not your heart be troubled, neither let it be afraid.",
    pattern: "zigzag",
    palette: "indigo",
  },
  {
    id: "john-3-16",
    word: "John 3:16",
    reference: "John 3:16",
    verse:
      "For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.",
    pattern: "wave",
    palette: "flame",
  },
  {
    id: "psalm-23-1",
    word: "Psalm 23:1",
    reference: "Psalm 23:1",
    verse: "The LORD is my shepherd; I shall not want.",
    pattern: "squares",
    palette: "cocoa",
  },
  {
    id: "phil-4-13",
    word: "Philippians 4:13",
    reference: "Philippians 4:13",
    verse: "I can do all things through Christ which strengtheneth me.",
    pattern: "zigzag",
    palette: "rust",
  },
];

export const MATCH_DECK: readonly MatchPair[] = [...MATCH_SAMPLE_PAIRS, ...EXTRA_PAIRS];

export type Difficulty = "easy" | "medium" | "hard";

/** Board sizes. `cols` = columns on phones, `colsWide` = from the sm breakpoint up. */
export const DIFFICULTIES: Record<
  Difficulty,
  { label: string; pairs: number; cols: number; colsWide: number; blurb: string }
> = {
  easy: { label: "Easy", pairs: 6, cols: 3, colsWide: 4, blurb: "12 cards · a gentle warm-up" },
  medium: { label: "Medium", pairs: 8, cols: 4, colsWide: 4, blurb: "16 cards · the classic" },
  hard: { label: "Hard", pairs: 12, cols: 4, colsWide: 6, blurb: "24 cards · for memory warriors" },
};

export const MAX_PLAYERS = 4;
