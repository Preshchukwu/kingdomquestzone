# AGENTS.md: Kingdom Quest Zone

This is the entry point for any AI agent working in this repo. Read it fully before writing code. Then read the rule files in `.agents/rules/`. They are binding.

> **No PRD exists yet.** Until `docs/PRD.md` is written, the **Product** section below is the source of truth for scope. If a task needs a product decision this file does not answer, stop and ask. Do not invent one.

---

## 1. Product

**Kingdom Quest Zone** (`@kingdomquestzone`) is a Christian social-gathering organisation. Its team comes to parties, youth meetings, church socials and birthdays and runs party games with clean, God-honouring content. It also sells its own games.

The website has three jobs, in priority order:

1. **Market the organisation** and get event bookings ("Bring Kingdom Quest to your party").
2. **Sell the games:**
   - **Truth or Dare: Spirit Quest, physical deck.** 40 cards: 15 Truth, 15 Dare, 8 Trivia, 1 Grace, 1 Judgement Day. It ships in a tuck box. The box verse is Proverbs 17:22.
   - **Truth or Dare: Spirit Quest, e-version.** A digital party mode, played pass-the-phone or on a TV screen.
   - **Kingdom Match, e-version only.** A memory-matching flip game. Players find pairs of word or verse cards (Jesus, Faith, Grace, Favour, Breakthrough, Jeremiah 29:11, Matthew 5:14…) with African-pattern borders.
3. **Delight people into playing.** A free, playable demo of each game sits on the site. The homepage Kingdom Match demo is **one free game per browser**, then it points to the full game.

### How the e-versions are sold (owner decision, 2026-12-23)

- **Played on the website, not downloaded.** No app-store apps and no APK files. The games run in the browser and can be installed as a PWA ("Add to Home screen", offline after first load).
- **Buy once**, no subscription. Payment through Flutterwave; the customer signs in with Supabase Auth and an entitlement unlocks the game on their account.

### How bookings work (owner decision, 2026-12-23)

- **Bookings go to the team on WhatsApp.** The "Plan your party" picker and the booking form on `/events` collect the key details (name, event type, date, guests, age group, city, optional venue and note), then open WhatsApp (`wa.me` click-to-chat) with a ready-made message for the customer to send. No email/phone fields, no Turnstile, no server call: WhatsApp shows the team who sent it.
- A plain "Chat with us on WhatsApp" button sits on `/events` and in the footer.
- The number lives in `WHATSAPP_NUMBER` in `src/content/site.ts`: the manager's WhatsApp, one number only (owner decision).
- `POST /api/bookings` stays in the codebase but is not called. Saving a copy of each booking to the database is optional, later, if the owner wants a record.

### Game rules the e-versions must implement

- **Truth / Dare / Trivia:** draw a card and do it. Trivia cards are discussion or Bible-knowledge questions. They can have an answer, which stays hidden until revealed.
- **Grace card:** the player views the next 5 cards, chooses any one, and plays it. The other 4 go back in their original order.
- **Judgement Day card:** the player draws the next card and gives it to any player they choose, who must play it.
- **Kingdom Match:** a grid of face-down cards. On each turn, flip two. A matching pair stays face-up and (optionally) reveals the full verse or meaning. A miss flips both back. It supports solo play (moves + timer) and local multiplayer (take turns, score per player).

### Audience and context

- The primary market is **Nigeria**. Players are mostly on **mid-range Android phones with costly mobile data**. Performance on those phones is a feature, not a nice-to-have.
- Prices are in **NGN**. Store money as integer kobo. **All payments go through Flutterwave.** Never use Paystack or Stripe.

### Content rules (non-negotiable)

- Everything must be decent, encouraging and God-honouring. No crude humour, no innuendo, nothing that mocks faith, nobody, or any denomination.
- Scripture quotations must use a **public-domain translation** (KJV or WEB) unless the owner supplies licensed text. Do not paste NIV, ESV, NLT and similar translations.
- **No fabricated social proof.** Stats, testimonials, player counts and event photos must be real. Until they are, render clearly marked placeholders (`TODO(content)`) and never ship them to production.
- "Judgement Day" is a playful game mechanic. Keep its visuals fun, not frightening.

---

## 2. Tech stack

| Concern             | Choice                                                                                                                                                                                                      |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Framework           | **Next.js 16 (App Router, Cache Components + Turbopack)**, React 19, TypeScript (strict)                                                                                                                    |
| Package manager     | **pnpm**                                                                                                                                                                                                    |
| Styling             | **Tailwind CSS v4** with CSS-variable design tokens (see `design-system.md`)                                                                                                                                |
| Motion              | **GSAP** (ScrollTrigger, SplitText, Flip, MorphSVG, DrawSVG, MotionPath, ScrambleText) + `@gsap/react` `useGSAP`, **Lenis** smooth scroll, **Motion** (`motion/react`) for small UI micro-interactions only |
| 3D                  | **Three.js via React Three Fiber + Drei**, `@react-three/postprocessing`; lazy-loaded, with a 2D fallback                                                                                                   |
| Character animation | **Rive** (`@rive-app/react-canvas`) for the knight mascot                                                                                                                                                   |
| Database            | **Supabase Postgres** accessed through **Drizzle ORM**; migrations with **drizzle-kit**                                                                                                                     |
| Auth                | **Supabase Auth** (email OTP + Google) via `@supabase/ssr`                                                                                                                                                  |
| Payments            | **Flutterwave v3 Standard** (hosted checkout) + webhook                                                                                                                                                     |
| Email               | **Resend** + React Email                                                                                                                                                                                    |
| Rate limiting       | **Upstash Redis** (`@upstash/ratelimit`)                                                                                                                                                                    |
| Bot protection      | **Cloudflare Turnstile** on public forms                                                                                                                                                                    |
| Validation          | **Zod** everywhere (env, request bodies, external API responses)                                                                                                                                            |
| State (client)      | **Zustand** for cart and game state                                                                                                                                                                         |
| Tests               | **Vitest** (unit), **Playwright** (e2e)                                                                                                                                                                     |
| Hosting             | **Vercel**. Put the DB and functions in the same region.                                                                                                                                                    |

Do not add a new major dependency without saying why in the PR or task summary.

---

## 3. Commands

```bash
pnpm dev            # local dev server
pnpm build          # production build (must pass before "done")
pnpm lint           # eslint
pnpm typecheck      # tsc --noEmit
pnpm test           # vitest
pnpm test:e2e       # playwright
pnpm db:generate    # drizzle-kit generate (create SQL migration from schema)
pnpm db:migrate     # apply migrations (uses DATABASE_URL_DIRECT)
pnpm db:seed        # seed products, card decks, shipping zones
pnpm db:studio      # drizzle studio
```

Supabase local: `supabase start` (needs Docker). Use the printed local URLs and keys in `.env.local`.

---

## 4. Where things live

```
AGENTS.md                     ← you are here
.agents/
  rules/                      ← binding rules: architecture, code style, design system, security
  skills/                     ← step-by-step skills (Flutterwave, API routes, DB migrations)
  workflows/                  ← multi-step workflows (e.g. new-api-route)
docs/
  ANIMATION_BRIEF.md          ← motion ambitions (adapted to this brand in design-system.md)
  brand/                      ← real deck artwork, logo, box dieline: the visual source of truth
  references/                 ← screenshots of inspiration sites (see design-system.md §10)
src/                          ← application code (layout in architecture.md)
drizzle/                      ← generated SQL migrations (committed)
```

---

## 5. Rules, skills and workflows

**Rules** (`.agents/rules/`). Always apply:

- `architecture.md`: system design, folder layout, data model, payment flow, route map.
- `code-style.md`: TypeScript, React, styling and animation code conventions.
- `design-system.md`: brand tokens, typography, components, motion system, page blueprint.
- `security.md`: secrets, payments, auth, input validation, headers, content safety.

**Skills** (`.agents/skills/`). Load them when the task matches:

- `flutterwave-integration`: anything touching checkout, payment verification, webhooks, refunds.
- `api-route-scaffolder`: creating or changing any `src/app/api/**/route.ts`.
- `db-migration-runner`: any schema change, migration, seed or DB reset.

**Workflows** (`.agents/workflows/`):

- `new-api-route.md`: the end-to-end procedure for adding an API endpoint.

If a rule and a request conflict, follow the rule and tell the user about the conflict.

---

## 6. Build order

Build one slice at a time and get each one polished before starting the next. This follows the animation brief: "get one section perfect before moving on".

1. **Foundation:** Next.js scaffold, env validation, Tailwind tokens, fonts, Lenis + GSAP providers, reduced-motion and "lite mode" detection, base layout, header and footer.
2. **Brand primitives:** `KqCard` (notched-corner card), pattern bands, buttons, marquee, section shells.
3. **Homepage, section by section**, following the blueprint in `design-system.md` §9. Start with 2D. Add the lazy 3D layer once the 2D version is complete.
4. **Data layer:** Drizzle schema, migrations, seed (products, decks, shipping zones), Supabase Auth.
5. **Booking flow:** the "Plan your party" picker and booking form, sent to the team on WhatsApp (done). Optional later: also save each booking to the database and list it in admin.
6. **Shop + Flutterwave checkout:** cart, checkout, callback, webhook, entitlements, order emails.
7. **Games:** the Kingdom Match demo, then the full game; then Truth or Dare demo, full party mode (Grace and Judgement Day mechanics), and the `/play` library.
8. **Admin:** orders (mark shipped), bookings, card content editor.
9. **Hardening:** e2e tests for the money path, performance pass on a mid-range Android, accessibility audit, security headers, SEO and OG images.

---

## 7. Definition of done (every task)

- `pnpm lint`, `pnpm typecheck`, `pnpm test` and `pnpm build` all pass.
- No `any`, no `@ts-ignore`, no `console.log` left behind (use the logger).
- UI works at 360px wide and at 1440px+, with keyboard only, and with `prefers-reduced-motion: reduce`.
- Every animation has a reduced-motion path and cleans up on unmount.
- Any money, auth or webhook change has tests (see the `flutterwave-integration` skill).
- New env vars are added to `src/env.ts` **and** `.env.example`.
- New API routes are added to the route table in `architecture.md`.
- Summarise what changed, what was not done, and any open question.

---

## 8. Open questions (ask the owner, don't guess)

- Final prices: physical deck, each e-version, a bundle.
- Shipping: zones and fees (Lagos / rest of Nigeria / international?), courier, delivery times.
- Currency: NGN only, or also USD for the diaspora?
- Full card text for both decks (only samples exist in `docs/brand/`).
- Booking: service area, pricing or packages, and whether to show prices or "request a quote".
- Whether bookings should also be saved to the database (today they go only to WhatsApp).
- Real photos, testimonials and numbers from past events.
- Domain name and sender email address.
- How many devices one e-version purchase may be used on.
- Whether the physical deck includes an unlock code for the e-version (owner is discussing it with the team; remind them before building checkout).

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
