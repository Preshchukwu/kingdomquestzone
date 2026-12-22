/** Motion tokens. Mirror of design-system.md §7. Use these, never ad-hoc eases/durations. */
export const ease = {
  enter: "expo.out",
  exit: "power2.in",
  camera: "power3.inOut",
  pop: "back.out(1.7)",
  flip: "power2.inOut",
  spring: "elastic.out(1, 0.5)",
  float: "sine.inOut", // idle bobbing loops
  linear: "none", // scrubbed scroll tweens and motion paths
} as const;

export const dur = {
  micro: 0.2,
  ui: 0.45,
  reveal: 0.8,
  flip: 0.6,
  cinematic: 1.6,
} as const;

export const stagger = {
  chars: 0.03,
  words: 0.06,
  items: 0.08,
} as const;
