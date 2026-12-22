---
trigger: always_on
description: TypeScript, React/Next.js, styling, animation and testing conventions for Kingdom Quest Zone.
---

# Code style

## 1. TypeScript

- `strict: true`, `noUncheckedIndexedAccess: true`, `noImplicitOverride: true`.
- **Never** use `any`, `@ts-ignore`, or non-null `!` on values you have not proven. Use `unknown` and narrow it, or parse with zod.
- Infer types from schemas. Do not duplicate them:
  - `type Order = typeof orders.$inferSelect`
  - `type CheckoutInput = z.infer<typeof checkoutSchema>`
- Prefer `type` over `interface`, except for public props that are extended.
- Model states as discriminated unions, not boolean soup:
  ```ts
  type DrawResult =
    | { kind: "card"; card: Card }
    | { kind: "grace"; options: Card[] }
    | { kind: "judgement"; card: Card; assignTo: PlayerId | null }
    | { kind: "empty" };
  ```
- `switch` on unions must be exhaustive (`default: assertNever(x)`).
- Money is always `number` of **minor units** (kobo) with a `Minor` suffix (`totalMinor`). Format only at render time with `formatMoney(minor, currency)` from `src/lib/money.ts`. Never use floats for money math.
- No enums. Use `as const` objects or string-literal unions.

## 2. Naming and files

- Files and folders: `kebab-case.ts(x)`. Components are `PascalCase` exports inside kebab files (`kq-card.tsx` → `export function KqCard`).
- One component per file, except tiny private sub-components.
- Hooks: `use-thing.ts` exporting `useThing`.
- Server functions are verbs: `createOrder`, `settleTransaction`, `grantEntitlements`.
- Booleans start with `is` / `has` / `can` / `should`.
- Use the `@/` import alias, which maps to `src/`. Avoid deep relative imports (`../../..`).
- Import order (enforced by eslint): node / external → `@/` internal → relative → styles.

## 3. React / Next.js

- Server Components by default. Put `"use client"` on the **leaf** that needs state, effects, refs or browser APIs.
- Pages and layouts fetch data by calling services directly (they are server code). Client components get data through props or the API. Never import `@/server/**` into a client file.
- Use `next/image` for raster images with explicit `sizes`, and `next/font` for fonts (see design-system).
- Forms:
  - Validate on the client with the same zod schema the server uses (`src/lib/schemas/*`).
  - The server still re-validates.
- No `useEffect` for derived state. Compute it during render, or `useMemo` only if it is measurably expensive.
- Keys are stable IDs, never array indexes for reorderable lists (decks, grids).
- Error boundaries: every route group has `error.tsx` and `not-found.tsx` in the brand style.
- Use `loading.tsx` / Suspense skeletons styled as face-down cards.

## 4. Styling (Tailwind v4)

- Use only tokens from `design-system.md` (`bg-kq-blue`, `text-kq-navy`, `rounded-card`…). **No raw hex values** in components. If you need a new value, add a token.
- Compose class names with `cn()` (clsx + tailwind-merge). Use variants via `cva` for primitives (Button, Badge, KqCard).
- Mobile-first: write base styles for 360px, then `sm: md: lg: xl:`.
- Fluid type and spacing use the `clamp()` tokens. Do not hand-tune font sizes per breakpoint.
- Do not use inline `style` except for values that animate or depend on data (CSS variables like `--tilt-x`).

## 5. Animation code

- Import GSAP only from `@/motion/gsap` (plugins are registered once there).
- Every GSAP usage goes inside `useGSAP(() => { … }, { scope: containerRef, dependencies: [...] })`. Never call `gsap.to` loose in a component body or a plain `useEffect`.
- Each section has one timeline. Name your labels (`tl.addLabel("reveal")`) so scroll positions are readable.
- Use the eases and durations from `@/motion/tokens`. No ad-hoc `"power2.out"` or `0.37` sprinkled around.
- **Animate only `transform` and `opacity`** (plus `clip-path` / `filter` on small elements). Never animate `width`, `height`, `top`, `left` or `box-shadow` in loops.
- Branch on reduced motion with `gsap.matchMedia()` and read lite/intro state with `motionEnv()` (`@/motion/motion-env`) **inside** `useGSAP`. Do not branch GSAP code on `useReducedMotion()` / `useLiteMode()`: during hydration they return their SSR snapshot (`true`), so the first run would take the reduced path and skip the intro.
  ```ts
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      // Always include BOTH `reduce` and `motion`: matchMedia only runs the callback when at
      // least one condition matches (with just { reduce, fine } it never runs on touch phones).
      mm.add({ reduce: MQ.reduce, motion: MQ.motion, fine: MQ.finePointer }, (ctx) => {
        const { reduce, fine } = ctx.conditions ?? {};
        const { intro, lite } = motionEnv();
        if (reduce || !intro) {
          gsap.set(items, { autoAlpha: 1 });
          return;
        }
        // full timeline; lighter variant when `lite`
      });
      return () => mm.revert();
    },
    { scope: ref },
  );
  ```
  The hooks are still fine for choosing what to _render_ (e.g. not mounting the R3F canvas in lite mode).
- Content must be readable and clickable **before** JS runs. `js-motion` is added to `<html>` before first paint by the inline boot script (`src/motion/boot-script.ts`), which removes it again if the app has not hydrated within 6s. Hide-then-reveal CSS keys off `html.js-motion [data-reveal]`, never default CSS.
- R3F:
  - Use `useFrame` with delta-based motion, and no allocations inside `useFrame`. Reuse vectors via `useMemo`.
  - Use instanced meshes for repeated objects.
  - Set `frameloop="demand"` when nothing is moving.
  - Dispose of what you create.
- Cap device pixel ratio: `<Canvas dpr={[1, 1.75]}>`.

## 6. Server code

- Every file in `src/server/**` starts with `import "server-only";`.
- Services:
  - take plain typed input and return typed results;
  - throw `ApiError` (from `@/server/http/errors`) for expected failures, with a code and HTTP status;
  - let unexpected errors bubble up.
- Route handlers follow the `api-route-scaffolder` skill exactly.
- Parse every external response (Flutterwave, Resend, Turnstile) with zod before using it.
- DB:
  - Use Drizzle query builder only. Raw SQL is only allowed through `sql` template tags, never by string concatenation.
  - Multi-step writes go in `db.transaction`.
  - Side effects (emails) happen **after** the transaction commits.
- Use `logger` from `@/server/logger`. Never use `console.*`.

## 7. Testing

- **Unit (Vitest):** game engines (grace, judgement, matching, shuffle fairness), money helpers, checkout total calculation, `settleTransaction` decision logic (mock the Flutterwave client and DB).
- **E2E (Playwright):** homepage renders with JS disabled; reduced-motion run; booking form; checkout up to the Flutterwave redirect (stub the network); callback page states; owned-game access vs. 403.
- Test names describe behaviour: `it("gives the judged card to the chosen player")`.
- No snapshot tests of large markup.

## 8. Tooling

- ESLint (`next/core-web-vitals`, `@typescript-eslint/strict`, `import/order`) and Prettier (default config, `printWidth: 100`).
- Conventional commits: `feat(shop): …`, `fix(payments): …`, `chore(db): …`. One concern per commit.
- No dead code, commented-out blocks, or TODOs without an owner tag. `TODO(content)`, `TODO(owner)` and `TODO(phase2)` are allowed.

## 9. Comments

- Comment **why**, not what. Explain non-obvious business rules inline (e.g. why we re-verify a webhook).
- Every exported service function gets a one-line JSDoc stating side effects (e.g. "Sends an email. Idempotent.").
