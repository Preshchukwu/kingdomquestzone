import { AGE_GROUPS } from "@/lib/schemas/booking";

/**
 * "Plan your party" rules. EVERYTHING here is a DRAFT guess for the preview:
 * TODO(owner): confirm group-size limits per game and the session-length rule.
 */
export type AgeGroup = (typeof AGE_GROUPS)[number];

export const AGE_GROUP_LABELS: Record<AgeGroup, string> = {
  teens: "Teens",
  "young-adults": "Young adults",
  mixed: "Mixed ages",
  "church-group": "Church group",
  couples: "Couples",
};

export const GUESTS = { min: 2, max: 100, initial: 20 } as const;

export type Fit = { status: "fits" | "teams"; note: string };

export const PLANNER_GAMES: readonly { key: string; name: string; fit: (guests: number) => Fit }[] = [
  {
    key: "icebreakers",
    name: "Icebreakers",
    fit: () => ({ status: "fits", note: "Everyone plays together" }),
  },
  {
    key: "truth-or-dare",
    name: "Truth or Dare: Spirit Quest",
    fit: (n) =>
      n <= 14
        ? { status: "fits", note: "One big circle" }
        : { status: "teams", note: `Split into ${Math.ceil(n / 10)} circles of about 10` },
  },
  {
    key: "trivia",
    name: "Trivia showdown",
    fit: (n) =>
      n < 6
        ? { status: "fits", note: "Play head-to-head" }
        : { status: "teams", note: `${Math.min(8, Math.max(2, Math.round(n / 6)))} teams` },
  },
  {
    key: "kingdom-match",
    name: "Kingdom Match (big screen)",
    fit: (n) =>
      n <= 8
        ? { status: "fits", note: "Take turns flipping" }
        : { status: "teams", note: "Teams take turns on the TV" },
  },
];

/** Suggested session length in minutes: 60 min base + 15 per 15 guests, 60–180, rounded to 15. */
export function suggestedMinutes(guests: number): number {
  const raw = 60 + Math.ceil(Math.max(0, guests - 10) / 15) * 15;
  return Math.min(180, Math.max(60, Math.round(raw / 15) * 15));
}

export function formatDuration(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m ? `${h}h ${m}m` : `${h} hour${h > 1 ? "s" : ""}`;
}
