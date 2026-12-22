/**
 * Kingdom Match demo pairs (sample cards only; the full deck lives in the DB).
 * Verse text: KJV (public domain). Words come from the physical-card drafts in docs/brand/.
 */
export type MatchPattern = "wave" | "zigzag" | "squares";
export type MatchPalette = "cocoa" | "indigo" | "deep" | "wine" | "rust" | "flame";

export type MatchPair = {
  id: string;
  word: string;
  reference: string;
  verse: string;
  pattern: MatchPattern;
  palette: MatchPalette;
};

export const MATCH_SAMPLE_PAIRS: readonly MatchPair[] = [
  {
    id: "jesus",
    word: "Jesus",
    reference: "Hebrews 13:8",
    verse: "Jesus Christ the same yesterday, and to day, and for ever.",
    pattern: "wave",
    palette: "indigo",
  },
  {
    id: "faith",
    word: "Faith",
    reference: "Hebrews 11:1",
    verse: "Now faith is the substance of things hoped for, the evidence of things not seen.",
    pattern: "zigzag",
    palette: "cocoa",
  },
  {
    id: "grace",
    word: "Grace",
    reference: "Ephesians 2:8",
    verse: "For by grace are ye saved through faith; and that not of yourselves: it is the gift of God.",
    pattern: "squares",
    palette: "deep",
  },
  {
    id: "favour",
    word: "Favour",
    reference: "Psalm 5:12",
    verse: "For thou, LORD, wilt bless the righteous; with favour wilt thou compass him as with a shield.",
    pattern: "wave",
    palette: "wine",
  },
  {
    id: "breakthrough",
    word: "Breakthrough",
    reference: "2 Samuel 5:20",
    verse: "The LORD hath broken forth upon mine enemies before me, as the breach of waters.",
    pattern: "zigzag",
    palette: "rust",
  },
  {
    id: "jer-29-11",
    word: "Jeremiah 29:11",
    reference: "Jeremiah 29:11",
    verse:
      "For I know the thoughts that I think toward you, saith the LORD, thoughts of peace, and not of evil, to give you an expected end.",
    pattern: "squares",
    palette: "flame",
  },
];
