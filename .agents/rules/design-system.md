---
trigger: always_on
description: Kingdom Quest Zone brand tokens, typography, signature motifs, components, motion system and homepage blueprint. Apply to all UI work.
---

# Design system

**The feeling:** a joyful, holy party. Think "game night at church, done like an Awwwards site". It is loud, colourful and tactile, like real cards on a table. It is never cheesy, never childish, never dark-edgy.

Source of truth for brand look: `docs/brand/`. Inspiration screenshots: `docs/references/` (see §10). Motion ambitions: `docs/ANIMATION_BRIEF.md`, adapted to this brand in §7–§9.

---

## 1. Colour tokens

Defined once as CSS variables in `src/app/globals.css` under `@theme`. Components use the Tailwind names, never hex.

### Core (from the Truth or Dare deck: the organisation's brand)

| Token          | Hex       | Use                                                                     |
| -------------- | --------- | ----------------------------------------------------------------------- |
| `kq-blue`      | `#00A3FF` | **Brand colour.** Hero fields, primary buttons, Truth cards, highlights |
| `kq-blue-700`  | `#0072B5` | Blue text/links on light backgrounds                                    |
| `kq-blue-100`  | `#D9F1FF` | Tints, hover washes                                                     |
| `kq-navy`      | `#04314A` | Deep backgrounds (card backs, Grace/Judgement), primary text on blue    |
| `kq-navy-900`  | `#021B29` | Darkest section backgrounds, footer                                     |
| `kq-coral`     | `#F0643F` | Dare cards, Judgement Day, "buy" accents, stickers                      |
| `kq-coral-700` | `#C2421F` | Coral that needs white text on it                                       |
| `kq-sun`       | `#F5C518` | Logo dot, stars, sparkles (small doses only)                            |
| `kq-mint`      | `#7FE0C0` | Logo dot, success states                                                |
| `kq-cream`     | `#FFF1E0` | Light section backgrounds, text on dark heritage colours                |
| `kq-ink`       | `#1A1416` | Body text on light, text on coral                                       |
| `kq-white`     | `#FFFFFF` | Card faces, text on navy                                                |

### Logo (Kingdom Quest Zone wordmark)

| Token         | Hex       | Use                                           |
| ------------- | --------- | --------------------------------------------- |
| `kq-sky`      | `#93D3DD` | Logo light letters, secondary accents on dark |
| `kq-teal`     | `#1A92AD` | Logo dark letters                             |
| `kq-charcoal` | `#231F20` | Logo background                               |

### Heritage (from the Kingdom Match flip cards: African pattern palette)

| Token             | Hex       |
| ----------------- | --------- |
| `heritage-gold`   | `#E8C306` |
| `heritage-flame`  | `#FF8206` |
| `heritage-ember`  | `#EE2712` |
| `heritage-wine`   | `#951A16` |
| `heritage-cocoa`  | `#3B0A06` |
| `heritage-indigo` | `#10235F` |
| `heritage-deep`   | `#032D33` |
| `heritage-rust`   | `#E45A24` |

Use the heritage palette for **Kingdom Match** surfaces and pattern bands. Use the core palette for everything else. Do not mix the two families inside one component, except in pattern bands.

### Contrast rules (WCAG AA, checked)

- **On `kq-blue`, text is `kq-navy` or `kq-ink`.** Navy on blue is about 4.9:1. **White on `kq-blue` fails (about 2.7:1).** Never put white body text on brand blue. White is allowed only for decorative giant display type that also has a navy outline or shadow.
- On `kq-coral`, text is `kq-ink` (about 6.6:1). For a white label, use `kq-coral-700` (about 5.1:1).
- On `kq-navy` / `kq-navy-900`, text is `kq-white` or `kq-cream`; accents are `kq-blue` or `kq-sun`.
- Focus rings: 3px `kq-sun` outline + 2px `kq-navy` offset. Visible on every background.

## 2. Typography

Load with `next/font/google` and `display: "swap"`. Subset to Latin.

| Role                                                       | Font                    | Why                                                                                                 |
| ---------------------------------------------------------- | ----------------------- | --------------------------------------------------------------------------------------------------- |
| **Poster** (giant headlines, numbers, marquees)            | **Anton**               | Condensed heavy type, the same feel as the Kingdom Match cards and the Sideband/Groovory references |
| **Brand** (section titles, buttons, card labels, eyebrows) | **Fredoka** (500–700)   | Rounded and friendly. It echoes the "TRUTH OR DARE" logotype                                        |
| **Body / UI / card prompts**                               | **Quicksand** (500–700) | The font printed on the physical cards, so web and deck feel like one product                       |

Fluid scale (tokens `text-display`, `text-h1`… in `@theme`):

```
--text-mega:    clamp(4.5rem, 14vw, 13rem)   /* footer wordmark, hero poster word; Anton, line-height .85, uppercase */
--text-display: clamp(3rem, 8vw, 7.5rem)     /* Anton, .9 */
--text-h1:      clamp(2.5rem, 5.5vw, 4.75rem)/* Fredoka 700, 1.0, tracking -0.01em */
--text-h2:      clamp(2rem, 4vw, 3.5rem)     /* Fredoka 700, 1.05 */
--text-h3:      clamp(1.5rem, 2.5vw, 2rem)   /* Fredoka 600, 1.15 */
--text-lead:    clamp(1.125rem, 1.6vw, 1.375rem) /* Quicksand 500, 1.55 */
--text-body:    1.0625rem                    /* Quicksand 500, 1.6 */
--text-small:   0.9375rem
--text-eyebrow: 0.8125rem                    /* Fredoka 600, uppercase, tracking .18em */
--text-card:    clamp(1.25rem, 2.2vw, 1.75rem) /* Quicksand 700, card prompts, centred */
```

Headline pattern from the references: **two-tone emphasis**. Most words are in navy or ink; one phrase is in blue or coral (for example, "Party games with a **Kingdom heart**."). Use at most one highlighted phrase per headline.

## 3. Signature motifs (the things that make it _ours_)

1. **The KQ card shape.** A rounded rectangle with **concave notched corners** and a **dashed inner border**, exactly like the physical deck (`docs/brand/tod-card-*.jpg`).
   - Build it once as `KqCard`, using an SVG `clipPath` or mask generated from width and height so it stays crisp at any size.
   - Variants: `truth` (blue), `dare` (coral), `trivia` (navy + blue burst), `grace` (navy face, blue frame), `judgement` (navy face, coral frame), `back` (navy with blue frame + logo), `match` (heritage, see 2).
   - This shape is reused for buttons-as-tickets, image masks, the preloader portal, section transitions and the cart badge.
2. **Heritage pattern bands.** Horizontal repeating SVG borders taken from the flip cards: **wave + dots**, **zigzag triangles**, **nested squares**, **spiky kente**, **adire-eye motif**.
   - Build them as tileable SVG `<pattern>` components (`PatternBand variant="wave" palette="sunset"`). Never use raster images.
   - Use them as section dividers, marquee rails and Kingdom Match card borders.
   - They can animate: a slow x-drift, or a DrawSVG on reveal.
3. **Burst / starburst.** The spiky "TRIVIA" burst shape. Use it for stickers, price tags, "NEW" badges and confetti.
4. **Doves, sparkles, 4-point stars.** These come from the deck logo. They are small, floating and playful, and serve as the particle vocabulary.
5. **The little knight.** The armoured figure from the "KINGDOM" logo (sword and shield, _the armour of God_, Ephesians 6:11) becomes the **mascot**.
   - He guides the scroll journey, reacts to wins, and holds the loading shield.
   - Build him in Rive with states: `idle`, `wave`, `cheer`, `think`, `run`. Art must be original, drawn from our own logo.
6. **Tilted stacks.** Cards and panels sit at slight rotations (−4°…4°) and overlap like cards dealt on a table (Groovory / Polygon references). Grids are never perfectly static.

> `docs/brand/match-card-grace.jpg`, `match-card-breakthrough.jpg` and `match-card-favour.png` are AI-generated drafts (one carries a "Meta AI" watermark). Use them only as style references. Rebuild every match card as SVG and never ship those files.

## 4. Space, shape, depth

- Spacing scale: 4px base (`1 = 0.25rem`). Section padding is `clamp(5rem, 12vw, 10rem)` vertical. Content max-width is `80rem`, with a `1.25rem` gutter on mobile and `2.5rem` on desktop.
- Radii:
  - `rounded-card` 1.25rem, used with the notch mask;
  - `rounded-panel` 2rem, for big section panels like the Sonera booking block;
  - `rounded-pill` 999px.
- **Chunky offset shadows**, not blurry ones. They make buttons and cards feel like pressable physical objects (IgboLearn reference):
  ```
  --shadow-chunk:    0 6px 0 0 var(--color-kq-navy);
  --shadow-chunk-sm: 0 4px 0 0 var(--color-kq-navy);
  --shadow-float:    0 30px 60px -20px rgb(4 49 74 / .45);   /* floating cards over imagery */
  ```
  On press, the element translates down 4–6px as the shadow shrinks to 0. Animate only the transform; swap the shadow via the `:active` class.
- Grain: a global 4% film-grain overlay (a tiny tiling PNG or SVG noise, `pointer-events:none`, `mix-blend-mode: multiply`). Disable it in lite mode.

## 5. Components (primitives in `src/components/ui/`)

| Component                 | Spec                                                                                                                                                                                                                                                                                                |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Button`                  | Variants:<br>• `primary`: blue bg, navy text, `shadow-chunk`<br>• `secondary`: navy bg, white text<br>• `buy`: coral bg, ink text<br>• `ghost`: navy outline<br>Fredoka 600, pill, min height 48px (56px for hero). Optional leading icon tile (Sonera style). Magnetic on desktop pointer devices. |
| `KqCard`                  | See motif 1. Props: `variant`, `flippable`, `face`, `back`, `tilt`. Flip = `rotateY` 180° with `backface-visibility:hidden`, 0.6s `kq.flip` ease.                                                                                                                                                   |
| `MatchCard`               | Heritage palette, pattern band top and bottom, Anton word centred. Face-down state = navy back + small KQ crown/dove mark.                                                                                                                                                                          |
| `PatternBand`             | SVG pattern; props `variant`, `palette`, `height`, `drift`.                                                                                                                                                                                                                                         |
| `Marquee`                 | Infinite ticker of Anton words separated by 4-point stars. Speed reacts to scroll velocity (skew ±6°). Variants on blue, navy and coral rails, optionally tilted −2° (Groovory/Playgrid). Pauses on hover and under reduced motion.                                                                 |
| `Eyebrow`                 | Small Fredoka uppercase label with a leading coloured square or star (Sonera / Playgrid pattern).                                                                                                                                                                                                   |
| `SectionPanel`            | Big rounded colour panel inset from the viewport edges (IgboLearn AI/word-of-day panels, Sonera booking panel).                                                                                                                                                                                     |
| `Sticker`                 | Starburst badge, rotates slightly, wobbles on hover.                                                                                                                                                                                                                                                |
| `StatTile`                | Anton number with count-up + Fredoka label. **Only real numbers.**                                                                                                                                                                                                                                  |
| `Polaroid`                | Photo in a white frame with a handwritten-style caption, tilted (Groovory about-page). Used for real event photos.                                                                                                                                                                                  |
| `Input / Select / Slider` | 52px fields, 2px navy border, `rounded-xl`, focus ring per §1. The slider thumb is a mini KQ card.                                                                                                                                                                                                  |
| `Toast`                   | Slides up from bottom-left, card-shaped, knight icon.                                                                                                                                                                                                                                               |
| `SoundToggle`             | Corner toggle, muted by default (drum-icon idea from IgboLearn; ours is a tambourine or dove).                                                                                                                                                                                                      |

Icons: `lucide-react` for UI icons. Custom brand glyphs (dove, star, crown, burst, knight head) live as SVG components in `src/components/ui/glyphs/`.

## 6. Imagery and illustration

- Real event photos (when available) get a **duotone treatment**: navy shadows, blue highlights, coral for a "Dare" section. This mirrors how Sonera tints all of its photos in its accent colour.
- Characters: an original, warm, cartoon-3D style of joyful young Nigerian friends playing cards. The IgboLearn reference shows the _quality bar_, not the characters to copy. Until art exists, use card-and-glyph compositions. Never use generic stock photos.
- 3D objects (R3F): the KQ cards with real thickness and the notched shape, a tuck box built from the dieline (`docs/brand/tod-box-dieline.pdf`), doves, 4-point stars, the Grace burst, a crown, a shield.

## 7. Motion system

### Tokens (`src/motion/tokens.ts`)

```ts
export const ease = {
  enter: "expo.out", // entrances
  exit: "power2.in",
  camera: "power3.inOut", // 3D camera / big pans
  pop: "back.out(1.7)", // playful pops, card lands
  flip: "power2.inOut", // card flips
  spring: "elastic.out(1, 0.5)", // tiny accents only (sticker wobble)
  float: "sine.inOut", // idle bobbing loops
  linear: "none", // scrubbed scroll tweens and motion paths
} as const;
export const dur = { micro: 0.2, ui: 0.45, reveal: 0.8, flip: 0.6, cinematic: 1.6 } as const;
export const stagger = { chars: 0.03, words: 0.06, items: 0.08 } as const;
```

### Rules

- 60fps target. Animate only `transform` and `opacity` in the DOM.
- Pins are short (≤ 150vh of scroll each). A user flicking through on a phone must be able to reach the booking CTA within 8 flicks.
- Anything that loops (floaters, marquee, pattern drift) pauses when off-screen (ScrollTrigger `toggleActions` or `IntersectionObserver`) and when the tab is hidden.
- `prefers-reduced-motion`: replace all flights, zooms, pins and parallax with 0.3s opacity fades. Marquees stop. Floaters freeze in place. Card flips become crossfades.
- **Lite mode** (see architecture §7): no WebGL, native scroll, the same storytelling done with 2D GSAP and CSS.
- Sound is optional and **off by default**. Its cues are a soft card-flick on flip, a choir "ah" chime on a match, and a whoosh on the portal. Total audio ≤ 150 KB, loaded only after the user enables sound.

### The signature moves (build these as reusable pieces in `src/components/motion/`)

| Move           | Description                                                                                                                                                                     |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SplitReveal`  | SplitText by chars. Letters rise from random `rotateX/Y` with z-depth, stagger `chars`, settle with `pop`. Words in the highlight colour land last, with a small sparkle burst. |
| `CardDeal`     | Elements start stacked as a deck at one point and **deal** to their layout positions with Flip. Each card arcs, spins 1–2 times and lands with a `pop` and a tiny shadow thud.  |
| `CardFlip`     | 3D Y-flip that reveals a face. It is used for reveals, CTAs (hover flips the "Book us" ticket to show the date picker hint) and the games.                                      |
| `NotchPortal`  | The KQ card notch-shape mask scales from a card on screen to fill the viewport, revealing the next scene. Used for the preloader → hero and the "zoom into a card" transitions. |
| `PatternDraw`  | Heritage pattern bands draw themselves in with DrawSVG, then drift.                                                                                                             |
| `Flyers`       | Doves, hearts, stars, "+1 Grace" and "Amen!" tags float along MotionPath curves like a live stream. Gentle, sparse, never covering text.                                        |
| `TiltCard`     | Holographic tilt + glare that follows the pointer (desktop pointer devices only).                                                                                               |
| `Magnetic`     | CTAs pull toward the cursor within 80px and spring back.                                                                                                                        |
| `CountUp`      | Digit-roll counters (ScrambleText for labels).                                                                                                                                  |
| `VelocitySkew` | Marquees and card rows skew with scroll velocity, then settle.                                                                                                                  |
| `Confetti`     | Burst of mini cards, stars and doves in brand colours. It fires on: a successful booking, a successful payment, a completed Kingdom Match, and the Judgement Day reveal.        |

## 8. Custom cursor (desktop pointer devices only)

The cursor is a small blue orb with a navy ring. Over links it grows. Over cards it becomes a mini card outline and the label "Flip". Over the demo game it says "Play". It leaves a 6-dot sparkle trail. Hide it on touch devices, in lite mode and under reduced motion. Always keep the native cursor for text inputs.

## 9. Homepage blueprint, "The Quest"

Each numbered item is one section with one timeline. Build and polish them in order. The 3D layer (if enabled) follows `sceneStore.island` as you scroll. Each section works fully in 2D first.

0. **Preloader: "Gathering the party…"**
   - A KQ deck riffle-shuffles in the centre (Truth, Dare, Trivia, Grace, Judgement faces flash by).
   - A counter rolls `0 → 100`.
   - Avatars pop in around the deck: "3 friends joined… 8… 12…".
   - At 100 the top card flips to the card-back logo, then **NotchPortal** opens into the hero.
   - Max 2.5s. Skippable on click. Shown once per session (sessionStorage). Hidden entirely under reduced motion.
1. **Hero**
   - Headline via `SplitReveal`, e.g. "Party games with a **Kingdom heart**." The copy is a draft; the owner approves final copy.
   - Lead line, then two CTAs: **Book us for your event** (primary) and **Play a free game** (ghost).
   - Centrepiece:
     - 3D: a floating deck tilting toward the cursor, with cards orbiting on a sine float and doves and stars drifting.
     - 2D fallback: layered `KqCard`s with parallax.
   - Background: brand-blue field with a subtle radial light, grain, and a camera drop-in from a starry navy sky.
   - Under the hero: a tilted **Marquee** reading "TRUTH ✦ DARE ✦ TRIVIA ✦ GRACE ✦ JUDGEMENT DAY ✦ KINGDOM MATCH ✦".
2. **"A merry heart doeth good"**
   - Proverbs 17:22 (KJV) is set huge in Anton and revealed word by word on scroll.
   - Below it sits who we are: a short paragraph and a stack of tilted **Polaroids** of real events (`TODO(content)` placeholders until we have photos).
3. **"How a Kingdom Quest night flows"** (IgboLearn journey reference)
   - A winding road or path; the knight walks it as you scroll.
   - Stops: **Arrive & icebreakers → Truth or Dare → Trivia showdown → Kingdom Match → Fellowship & send-off**.
   - The sky shifts from afternoon blue to sunset coral to night navy with stars as you scroll.
   - In 3D this is the camera spline flight across "islands", one per stop.
4. **Meet the cards** (pinned horizontal scroll)
   - The five card types slide past.
   - Each card tilts in 3D as it crosses the centre and **flips to show a real sample prompt**. The mechanic (Grace, Judgement) is explained in one line.
   - The last card **zooms in** (NotchPortal) and the next section lives "inside" the card.
5. **Play right here** (IgboLearn "try it" reference)
   - A real playable **Kingdom Match** mini-board (6 pairs, sample cards).
   - Tabs switch to **Draw a card**: a one-tap sample Truth or Dare draw.
   - Moves and time are shown in a chunky HUD.
   - Winning fires confetti, the knight cheers, and the CTA reads "Get the full game".
6. **Plan your party** (Playgrid "What are we playing today?" reference)
   - A guest-count slider (2–100) plus chips for who's coming (Teens / Young adults / Mixed ages / Church group / Couples).
   - A live list shows which games fit ("Fits" / "Split into teams") and a suggested session length.
   - CTA: **Request this party**, which goes to `/events` with the choices pre-filled.
7. **The shop**
   - Products start as one stacked deck and **CardDeal** into the product grid on scroll.
   - Products: physical deck (3D tuck box that rotates on hover), Truth or Dare e-version, Kingdom Match e-version, bundle.
   - Price stickers are starbursts. "Add to cart" uses the `buy` button.
8. **Proof** (real data only)
   - `StatTile`s (events hosted, players, cities) count up.
   - Testimonial cards orbit slowly in a 3D carousel (2D: a draggable row).
   - Hidden until real content exists.
9. **Booking CTA panel** (Sonera "Bring … to your stage" reference)
   - A huge coral or blue `SectionPanel` reading "Bring Kingdom Quest to your party."
   - Includes the knight waving and a big ticket-shaped button.
10. **Footer**
    - Pattern band on top, link columns, socials (@kingdomquestzone: YouTube, TikTok, Instagram).
    - A **giant "KINGDOM QUEST" wordmark** made of tiny KQ cards or pixels that scatter from the pointer and re-form (Playgrid reference).
    - In 3D, the camera pulls all the way out so the whole quest world becomes a tiny globe, with "See you at the next party".

**Easter eggs.**

- Konami code: a flock of doves.
- Clicking the logo 5 times: the knight runs across the screen with his shield.
- Holding a card for 3s in the demo: it reveals a hidden blessing verse.

## 10. Reference map (`docs/references/`)

What to borrow is the _idea_, never the layout pixel-for-pixel, their characters, or their copy.

| File prefix   | Borrow                                                                                                                                                                                                                     |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `igbolearn-*` | Warm, illustrated cultural pride; a playable mini-game embedded in marketing; journey road with day→night; chunky pressable buttons; seasonal promo modal (use ours for Christmas / Easter promos); character crowd footer |
| `sonera-*`    | Bold texture typography; one loud accent colour; icon-tile buttons; "Bring X to your stage" booking panel; duotone photos; giant footer wordmark                                                                           |
| `hopwick-*`   | A playable game hero ("press space or tap to play"); a trailer block with a big play button                                                                                                                                |
| `groovory-*`  | Tilted cards with a colour footer strip; huge stat numbers; marquee bands; vertical colour-tab navigation; polaroid memories                                                                                               |
| `playgrid-*`  | Group-size slider → "what fits" list; pixel/scatter hero graphic that reacts to the cursor; giant scattering footer wordmark; minimal clean nav                                                                            |
| `sonicfast-*` | Tilted, angled image rows that slide on scroll                                                                                                                                                                             |
| `polygon-*`   | Stacked, tilted feature cards with colourful labels; playful blob shapes                                                                                                                                                   |
| `sideband-*`  | Poster-scale condensed headlines; numbered banner rows ("01 Truth, 02 Dare…"); collage cut-outs                                                                                                                            |

## 11. Accessibility (part of design, not an afterthought)

- All game interactions are keyboard-operable:
  - arrow keys move between cards in Kingdom Match;
  - Enter/Space flips;
  - screen readers announce matches through an `aria-live` region.
- Every card flip has an equivalent text state. Face-down cards are labelled "Card 3, face down".
- Hit targets are at least 44×44px. The text never relies on colour alone.
- Pinned sections expose a "Skip to booking" link.
