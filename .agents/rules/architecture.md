---
trigger: always_on
description: System architecture, folder layout, data model, payment and entitlement flows, route map for Kingdom Quest Zone.
---

# Architecture

## 1. Principles

1. **Server owns truth.** Prices, totals, payment status, entitlements and full card decks live on the server. The client only displays them.
2. **Thin edges, fat services.** Route handlers, pages and server actions parse input, call a service in `src/server/services/`, and shape the response. Business logic never lives in a route file or a component.
3. **Progressive spectacle.** Every page works as fast, plain, accessible HTML first. GSAP enhances it. WebGL is a lazy, optional layer with a 2D fallback.
4. **Idempotent money.** Every payment code path can run twice without double-charging, double-granting or double-emailing.
5. **One way to do each thing.** Follow the patterns here. Do not introduce a parallel pattern (a second ORM, fetch wrapper, state library or animation engine).

## 2. Folder layout

```
src/
  app/
    (marketing)/
      page.tsx                    # homepage (the cinematic one)
      events/page.tsx             # booking: "Plan your party" + form → WhatsApp (wa.me)
      about/page.tsx
      games/page.tsx              # both games overview
      games/[slug]/page.tsx       # rules + free demo (sample cards only) + buy
      how-to-order/page.tsx
      shop/page.tsx
      shop/[slug]/page.tsx
    (store)/
      cart/page.tsx
      checkout/page.tsx           # shipping details + summary → POST /api/checkout
      checkout/callback/page.tsx  # Flutterwave redirect lands here; server-verifies
    (play)/
      play/page.tsx               # library of owned games (auth)
      play/truth-or-dare/page.tsx
      play/kingdom-match/page.tsx
    (account)/
      sign-in/page.tsx
      account/page.tsx            # orders, owned games
    admin/                        # role = admin only (layout guards it)
      orders/ bookings/ cards/ products/
    api/                          # route handlers (see route map §8)
    layout.tsx                    # fonts, providers, <SmoothScroll/>, <MotionRoot/>
    opengraph-image.tsx, sitemap.ts, robots.ts
  components/
    ui/                           # primitives: Button, KqCard, Input, Dialog, Marquee, PatternBand…
    sections/                     # homepage/marketing sections, one folder per section
    game/                         # shared game UI (CardFlip, PlayerBar, Scoreboard)
    motion/                       # reusable motion components (SplitReveal, Magnetic, TiltCard, Flyers)
    three/                        # R3F scenes, all dynamically imported with ssr:false
  motion/
    gsap.ts                       # registers plugins once, exports gsap + eases
    lenis.tsx                     # Lenis provider synced to gsap.ticker
    tokens.ts                     # durations, eases, staggers (mirror of design-system §7)
    use-reduced-motion.ts
    use-lite-mode.ts              # low-power / save-data / low-memory detection
  games/
    truth-or-dare/engine.ts       # pure, framework-free game logic (deck, grace, judgement)
    kingdom-match/engine.ts       # pure, framework-free matching logic
    */store.ts                    # zustand store wrapping the engine
  lib/                            # client-safe helpers: cn(), money format, constants
  server/                         # SERVER ONLY: every file starts with `import "server-only"`
    db/index.ts                   # drizzle client (pooled)
    db/schema/*.ts                # tables, one file per domain
    http/                         # route helpers: withRoute, ApiError, ok/fail, parseJson
    auth/                         # getSession, requireUser, requireAdmin
    payments/flutterwave.ts       # Flutterwave API client
    services/                     # orders, payments, checkout, entitlements, bookings, games, email
    ratelimit.ts
    logger.ts
  env.ts                          # zod-validated env (server + client split)
  proxy.ts                        # Next 16 "proxy" (was middleware): Supabase session refresh + optimistic guards
drizzle/                          # generated SQL migrations (committed, never hand-edited after apply)
scripts/seed.ts
tests/
  unit/  e2e/
```

Rules:

- `src/server/**` must never be imported from a client component. `import "server-only"` makes that a build error.
- Game engines in `src/games/*/engine.ts` are **pure TypeScript**: no React, no DOM, no fetch. That makes them fully unit-testable.
- Three.js code lives only in `src/components/three/` and is only loaded through `next/dynamic(..., { ssr: false })`.

## 3. Rendering strategy

| Page                                      | Strategy                                                                                                                                                                              |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Home, about, events, shop list, product   | Static shell (Cache Components). DB reads such as product prices go in a `"use cache"` function with `cacheLife("hours")` + `cacheTag("products")`; admin edits call `revalidateTag`. |
| Cart, checkout                            | Client cart (Zustand, persisted). Checkout page is dynamic.                                                                                                                           |
| Checkout callback                         | Dynamic server component. Verifies with Flutterwave before rendering.                                                                                                                 |
| Play library and full games               | Dynamic, auth-guarded. Decks fetched from the API only after an entitlement check.                                                                                                    |
| Demos (on /games/[slug] and the homepage) | Static. They use **sample cards only**, bundled into the page.                                                                                                                        |
| Admin                                     | Dynamic, admin-guarded, `noindex`.                                                                                                                                                    |

Server Components are the default. Add `"use client"` only to the smallest leaf that needs it.

## 4. Data model (Drizzle, Postgres)

Money is **integer minor units (kobo)** with a `currency` column (`'NGN'` default). Timestamps are `timestamptz`. IDs are `uuid` (`gen_random_uuid()`).

```
profiles          id (= auth.users.id) PK, email, full_name, phone, role ('customer'|'admin'), created_at
products          id, slug UNIQUE, name, kind ('physical'|'digital'|'bundle'), game_keys text[],
                  price_minor int, currency, stock int NULL (physical only), active bool, sort int,
                  created_at, updated_at
shipping_zones    id, code UNIQUE ('LAGOS','NG_OTHER',…), name, fee_minor int, currency, active
orders            id, tx_ref UNIQUE, user_id NULL → profiles, email, full_name, phone,
                  status ('pending'|'paid'|'fulfilled'|'failed'|'cancelled'|'refunded'|'needs_review'),
                  subtotal_minor, shipping_minor, total_minor, currency,
                  shipping_zone_id NULL, shipping_address jsonb NULL,
                  flw_transaction_id bigint UNIQUE NULL, paid_at, fulfilled_at, created_at, updated_at
order_items       id, order_id → orders ON DELETE CASCADE, product_id → products,
                  product_name (snapshot), unit_price_minor (snapshot), quantity
entitlements      id, user_id → profiles, game_key ('truth-or-dare'|'kingdom-match'),
                  order_id → orders, granted_at, revoked_at NULL,
                  UNIQUE (user_id, game_key)
payment_events    id, provider ('flutterwave'), provider_event_id, event_type, tx_ref,
                  payload jsonb, received_at, processed_at NULL, error text NULL,
                  UNIQUE (provider, provider_event_id)
bookings          id, full_name, email, phone, event_type, event_date date, guest_count int,
                  age_group, city, venue, message, status ('new'|'contacted'|'confirmed'|'declined'|'done'),
                  created_at
games             key PK ('truth-or-dare'|'kingdom-match'), name, active
game_cards        id, game_key → games, kind ('truth'|'dare'|'trivia'|'grace'|'judgement'|'match'),
                  prompt text, answer text NULL, reference text NULL (e.g. 'Jeremiah 29:11'),
                  verse_text text NULL (public-domain translation only), pattern text NULL
                  ('wave'|'zigzag'|'squares'|'kente'|'adire'), palette text NULL, is_sample bool,
                  active bool, sort int
match_scores      (phase 2) id, user_id, grid ('3x4'|'4x4'|'4x6'), moves, ms, created_at
```

- Every table has **RLS enabled with no anon policies**. The app reaches the DB only from the server through Drizzle. This blocks the public Supabase REST endpoint (see `security.md`).
- Snapshots (`product_name`, `unit_price_minor`) keep order history correct when prices change.
- `orders.status` changes only through the functions in `services/orders.ts` (see the state machine below).

### Order state machine

```
pending ──(verified successful payment, amount+currency match)──▶ paid
pending ──(verified failed / user cancelled)──────────────────────▶ failed | cancelled
pending ──(verified successful but amount/currency mismatch)──────▶ needs_review
paid ──(all items digital: entitlements granted)──────────────────▶ fulfilled   (automatic)
paid ──(physical: admin marks shipped)────────────────────────────▶ fulfilled
paid | fulfilled ──(admin refund confirmed in Flutterwave)────────▶ refunded (+ revoke entitlements)
```

Every transition is a conditional `UPDATE … WHERE status = '<expected>'`. If zero rows are updated, the transition already happened, and the code treats that as success. That is how the flow stays idempotent.

## 5. Checkout and payment flow (Flutterwave Standard)

```
Client                     Our server                                   Flutterwave
──────                     ──────────                                   ───────────
cart → POST /api/checkout ─▶ validate (zod) + auth if any digital item
                             load products from DB, compute totals server-side
                             create order (pending) + items, tx_ref = "KQZ-<random>"
                             POST /v3/payments  ─────────────────────────▶ returns hosted link
                         ◀── { checkoutUrl }
window.location = link ─────────────────────────────────────────────────▶ customer pays
                                                                           redirect_url?status&tx_ref&transaction_id
GET /checkout/callback ────▶ settleTransaction(transaction_id)
                             (GET /v3/transactions/:id/verify, compare to order)  ◀─▶
                             render success / pending / failed
                                                                           webhook charge.completed
POST /api/webhooks/flutterwave ◀───────────────────────────────────────────
                             check verif-hash → record event (idempotent)
                             settleTransaction(data.id) → 200
```

- **Both** the callback page and the webhook call the same `settleTransaction()` in `services/payments.ts`. Whichever runs first wins. The other one is a no-op.
- Redirect query params (`status`, `tx_ref`) are **never trusted**. Only the verify API response counts.
- Buying any digital item **requires sign-in** so the entitlement attaches to a user. Physical-only carts may check out as a guest.
- Full details and code: `.agents/skills/flutterwave-integration/SKILL.md`.

## 6. Game content delivery

- `GET /api/games/[gameKey]/deck` returns the full active deck **only** if the signed-in user has an unrevoked entitlement. Otherwise it returns 403.
- Demos ship only `is_sample = true` cards, embedded at build time. Full decks never appear in a JS bundle, a static page, or `public/`.
- Shuffling happens on the client inside the pure engine (Fisher–Yates with `crypto.getRandomValues`). The deck response is cacheable per user (`Cache-Control: private, max-age=300`).
- The e-versions work **offline after load**. Cache the deck in memory and `sessionStorage` for the session. A service worker is a phase 2 option.

## 7. Motion and 3D architecture

- `MotionRoot` (client, in the root layout) does three things:
  - registers GSAP plugins once;
  - starts Lenis and drives it from `gsap.ticker` (`lenis.on('scroll', ScrollTrigger.update)`, `gsap.ticker.lagSmoothing(0)`);
  - exposes `useLiteMode()` and `useReducedMotion()`.
- **Lite mode** is on when any of these is true:
  - `prefers-reduced-motion: reduce`;
  - `navigator.connection.saveData`;
  - `navigator.deviceMemory <= 4`;
  - `hardwareConcurrency <= 4`;
  - WebGL is unavailable.

  In lite mode, there is no Three.js, no Lenis smoothing (native scroll), particle counts are cut by 90%, and there is no custom cursor.

- Each homepage section owns **one** GSAP timeline, created inside `useGSAP(() => …, { scope: ref })`, so it is reverted automatically on unmount.
- The 3D layer is a single persistent `<Canvas>` behind the content (`position: fixed`, `pointer-events: none` unless interactive). It loads via `next/dynamic` **after** the LCP element has painted and the browser is idle (`requestIdleCallback`). Sections tell the scene what to show through a small Zustand `sceneStore` (current island, scroll progress). Sections never import Three.js directly.
- Assets: GLB compressed with Draco/Meshopt, KTX2 textures, all under `public/3d/`. **Total 3D payload ≤ 1.5 MB**, loaded after interaction-ready.

## 8. Route map (keep this table updated)

| Method            | Path                              | Auth                            | Purpose                                                                                 |
| ----------------- | --------------------------------- | ------------------------------- | --------------------------------------------------------------------------------------- |
| POST              | `/api/checkout`                   | optional (required if digital)  | Create pending order + Flutterwave hosted link                                          |
| POST              | `/api/webhooks/flutterwave`       | `verif-hash`                    | Payment webhook → `settleTransaction`                                                   |
| GET               | `/api/orders/[txRef]`             | owner or admin                  | Order status (for callback page polling while pending)                                  |
| POST              | `/api/bookings`                   | public + Turnstile + rate limit | Booking enquiry. **Not called:** bookings go via WhatsApp; kept for an optional DB copy |
| GET               | `/api/games/[gameKey]/deck`       | user with entitlement           | Full deck for e-version                                                                 |
| POST              | `/api/games/kingdom-match/scores` | user (phase 2)                  | Submit a best score                                                                     |
| PATCH             | `/api/admin/orders/[id]`          | admin                           | Mark shipped / fulfilled / refunded                                                     |
| PATCH             | `/api/admin/bookings/[id]`        | admin                           | Update booking status                                                                   |
| POST/PATCH/DELETE | `/api/admin/cards[/id]`           | admin                           | Manage card content                                                                     |

Pages (`/checkout/callback`, admin pages) may call services directly as Server Components. They do not need to call our own API over HTTP.

## 9. Environment variables

All variables are declared and validated in `src/env.ts` (zod). Validation runs on first access to `env`, so static pages build without secrets, but any code path that reads a missing variable throws immediately. `SKIP_ENV_VALIDATION=1` disables it (CI lint/typecheck/test only, never in deployed environments). Mirror every one in `.env.example`.

```
NEXT_PUBLIC_SITE_URL
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
NEXT_PUBLIC_TURNSTILE_SITE_KEY
SUPABASE_SERVICE_ROLE_KEY          # server only, admin auth operations
DATABASE_URL                       # pooled (Supavisor transaction mode, :6543), app runtime
DATABASE_URL_DIRECT                # direct (:5432), migrations only
FLW_SECRET_KEY                     # Flutterwave secret key (FLWSECK-…)
FLW_SECRET_HASH                    # the "secret hash" set in the Flutterwave dashboard webhook settings
RESEND_API_KEY
EMAIL_FROM                         # e.g. "Kingdom Quest Zone <hello@…>"
EMAIL_ADMIN_TO                     # who gets booking/order notifications
UPSTASH_REDIS_REST_URL
UPSTASH_REDIS_REST_TOKEN
TURNSTILE_SECRET_KEY
```

## 10. Observability

- `src/server/logger.ts` writes structured JSON logs (`level`, `msg`, `event`, `txRef`, `orderId`, `requestId`). Never log secrets, full webhook payloads, or customer addresses.
- Every payment state transition logs one line with `event: "order.<transition>"`.
- Vercel Analytics plus Speed Insights. Track Core Web Vitals per page, especially on mobile.
