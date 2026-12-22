import type { KqCardProps } from "@/components/ui/kq-card";

type Variant = NonNullable<KqCardProps["variant"]>;

/**
 * Truth or Dare: Spirit Quest card types. Counts are from the physical deck (AGENTS.md §1).
 * Prompts are the real samples in docs/brand/. Mechanic lines are DRAFT: TODO(owner) approve.
 */
export const CARD_TYPES: readonly {
  variant: Exclude<Variant, "back">;
  name: string;
  count: number;
  prompt: string;
  mechanic: string;
}[] = [
  {
    variant: "truth",
    name: "Truth",
    count: 15,
    prompt: "If your prayer life had a nickname, what would it be?",
    mechanic: "Answer honestly. No dodging, no sermons!",
  },
  {
    variant: "dare",
    name: "Dare",
    count: 15,
    prompt: "Act like Jonah trying to escape from God's assignment.",
    mechanic: "Do it, make everyone laugh, pass the deck.",
  },
  {
    variant: "trivia",
    name: "Trivia",
    count: 8,
    prompt: "Can someone be genuinely gifted by God but still lack good character? Explain.",
    mechanic: "Bible knowledge and real talk. Some have an answer to reveal.",
  },
  {
    variant: "grace",
    name: "Grace",
    count: 1,
    prompt: "You can view the next 5 cards, choose any card amongst them and play your turn",
    mechanic: "Peek at the next 5, play the one you like. The rest go back in order.",
  },
  {
    variant: "judgement",
    name: "Judgement Day",
    count: 1,
    prompt: "Pick the next card and give it to any friend of your choice",
    mechanic: "Draw the next card and hand it to anyone. They must play it!",
  },
];
