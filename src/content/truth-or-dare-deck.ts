import type { TodCard } from "@/games/truth-or-dare/engine";
import { CARD_TYPES } from "./card-types";

/**
 * Truth or Dare: Spirit Quest, PREVIEW deck (40 cards, same mix as the physical deck:
 * 15 Truth, 15 Dare, 8 Trivia, 1 Grace, 1 Judgement Day).
 *
 * The first card of each type is the REAL sample from docs/brand/. Every other card is a DRAFT
 * written for the preview: TODO(owner) send the real card text. In the shop phase the full deck
 * moves to the database and is served by /api/games/truth-or-dare/deck after an entitlement check.
 * Content rules (AGENTS.md): decent, encouraging, God-honouring; trivia answers checked against KJV.
 */
const real = (type: TodCard["type"]) => CARD_TYPES.find((c) => c.variant === type)?.prompt ?? "";

const TRUTH = [
  real("truth"),
  "What's one prayer God answered that you'll never forget?",
  "Which Bible character are you most like, and why?",
  "What's the funniest thing that has ever happened to you in church?",
  "Who in this room are you thankful for, and why?",
  "Which worship song do you sing loudest when nobody is listening?",
  "What's one good habit you'd love to build this year?",
  "If you could ask God one question face to face, what would it be?",
  "What Bible verse carried you through a hard time?",
  "What's the boldest thing you've ever done because of your faith?",
  "If your life were a sermon, what would the title be?",
  "Who first taught you about Jesus, and what do you remember most?",
  "What would you do if you knew you couldn't fail?",
  "What's one thing people here don't know about you that would make them smile?",
  "What's the best piece of advice an older Christian ever gave you?",
];

const DARE = [
  real("dare"),
  "Sing the chorus of your favourite worship song like an opera singer.",
  "Act out the walls of Jericho falling down, sound effects included.",
  "Preach a 30-second sermon on why jollof rice is a blessing.",
  "Give a genuine compliment to everyone in the circle.",
  "Walk across the room like Peter on the water, then 'sink' dramatically halfway.",
  "Say the first five books of the Bible as fast as you can, three times.",
  "Lead everyone in a 20-second praise dance.",
  "Act out Zacchaeus trying to see Jesus over the crowd.",
  "Speak like the King James Bible (thee, thou, verily) until your next turn.",
  "Pray a short blessing over the person on your left.",
  "Do 10 jumping jacks while saying John 3:16.",
  "Hum a hymn and let the group guess it in three tries.",
  "Act like the lost sheep until someone 'finds' you.",
  "Tell the story of David and Goliath in exactly ten words.",
];

const TRIVIA: { text: string; answer?: string }[] = [
  { text: real("trivia") }, // discussion card: no single answer
  { text: "Which disciple walked on the water towards Jesus?", answer: "Peter (Matthew 14:29)." },
  { text: "How long was Jonah inside the great fish?", answer: "Three days and three nights (Jonah 1:17)." },
  { text: "Who was thrown into the lions' den for praying to God?", answer: "Daniel (Daniel 6)." },
  {
    text: "What was Jesus' first miracle in the Gospel of John?",
    answer: "Turning water into wine at a wedding in Cana (John 2:1–11).",
  },
  {
    text: "Name the fruit of the Spirit. How many can you get?",
    answer: "Love, joy, peace, longsuffering, gentleness, goodness, faith, meekness, temperance (Galatians 5:22–23).",
  },
  { text: "Which book comes straight after the four Gospels?", answer: "Acts (the Acts of the Apostles)." },
  { text: "What did David use to bring down Goliath?", answer: "A sling and a stone (1 Samuel 17:49)." },
];

export const TOD_DECK: readonly TodCard[] = [
  ...TRUTH.map((text, i) => ({ id: `truth-${i + 1}`, type: "truth" as const, text })),
  ...DARE.map((text, i) => ({ id: `dare-${i + 1}`, type: "dare" as const, text })),
  ...TRIVIA.map((t, i) => ({ id: `trivia-${i + 1}`, type: "trivia" as const, ...t })),
  { id: "grace", type: "grace", text: real("grace") },
  { id: "judgement", type: "judgement", text: real("judgement") },
];

export const TOD_MAX_PLAYERS = 12;
