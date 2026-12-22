/** "How a Kingdom Quest night flows" stops (design-system §9.3). Descriptions DRAFT: TODO(owner) approve. */
export const FLOW_STOPS = [
  {
    key: "arrive",
    title: "Arrive & icebreakers",
    body: "We set up, learn names and warm the room with quick games so even the shy ones join in.",
    icon: "door",
  },
  {
    key: "tod",
    title: "Truth or Dare",
    body: "Spirit Quest cards go round the circle: honest answers, silly dares, zero awkwardness.",
    icon: "cards",
  },
  {
    key: "trivia",
    title: "Trivia showdown",
    body: "Teams battle on Bible knowledge and fun questions. Bragging rights are on the line.",
    icon: "trophy",
  },
  {
    key: "match",
    title: "Kingdom Match",
    body: "The flip game on the big screen. Find the pairs, read the verses, cheer the winners.",
    icon: "grid",
  },
  {
    key: "send-off",
    title: "Fellowship & send-off",
    body: "We slow down, share what stood out, pray together and send everyone home glad.",
    icon: "dove",
  },
] as const;
