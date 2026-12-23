---
trigger: always_on
description: Security rules for secrets, payments (Flutterwave), auth, data access, input handling, headers and content for Kingdom Quest Zone.
---

# Security

These rules are mandatory. If a request would break one, stop and explain why.

## 1. Secrets and environment

- Secrets live only in Vercel env vars and a local `.env.local`, which is git-ignored. **Never** commit `.env*` files other than `.env.example` with empty values.
- Only these may be `NEXT_PUBLIC_`:
  - site URL
  - Supabase URL
  - Supabase anon key
  - Turnstile site key

  Nothing else.

- `FLW_SECRET_KEY`, `FLW_SECRET_HASH`, `SUPABASE_SERVICE_ROLE_KEY`, `DATABASE_URL*`, `RESEND_API_KEY`, `UPSTASH_*` and `TURNSTILE_SECRET_KEY` are read only via `env` from `src/env.ts`, inside `src/server/**`.
- `src/env.ts` validates every variable at boot. A missing secret must crash the build, not fail silently at runtime.
- Use Flutterwave **test keys** in every environment except production. The production keys exist only in Vercel's Production environment.
- Never print secrets, tokens, OTPs or full payment payloads to logs, errors, client responses or analytics.

## 2. Payments (Flutterwave)

1. **The server computes every amount.** The client sends only product IDs, quantities and a shipping zone code. The server loads prices from the DB, computes subtotal, shipping and total, and stores them on the order _before_ creating the payment link.
2. **The client never decides payment status.** The redirect query (`?status=successful`) is a hint only. An order becomes `paid` **only** after `GET /v3/transactions/:id/verify` returns all of the following:
   - `data.status === "successful"`;
   - `data.tx_ref === order.tx_ref`;
   - `data.currency === order.currency`;
   - `Math.round(data.amount * 100) === order.total_minor`.

   A mismatch moves the order to `needs_review`, never to `paid`.

3. **Webhook authentication.** Compare the `verif-hash` header to `FLW_SECRET_HASH` with `crypto.timingSafeEqual`, checking lengths first. If it is missing or wrong, return `401`, process nothing, and log only the fact that it failed. After authentication, **still re-verify** the transaction via the API. The webhook body is a notification, not proof.
4. **Idempotency.** Each webhook is recorded in `payment_events` with `UNIQUE(provider, provider_event_id)`. State transitions are conditional updates (`WHERE status = 'pending'`). Fulfilment, entitlement grants and emails must be safe to run twice.
5. `tx_ref` values are generated server-side from `crypto.randomBytes` (for example `KQZ-` + 16 base32 chars). Never use sequential or guessable references. Never derive one from user input.
6. Card data never touches our servers. We use Flutterwave's hosted checkout. Do not build custom card forms or use inline card-charge endpoints.
7. Refunds are issued only by an admin action. They call Flutterwave's refund endpoint, then revoke entitlements, and both steps are logged.

## 3. Authentication and authorisation

- Supabase Auth via `@supabase/ssr` with HTTP-only cookies. `src/proxy.ts` (Next 16's renamed middleware) refreshes the session and does optimistic redirects for `/account`, `/play` and `/admin`. It is not the authorization boundary: every page, action and route re-checks.
- **Authorisation is checked again in every server entry point.** Middleware is a convenience, not the security boundary:
  - `requireUser()` for user routes;
  - `requireAdmin()` (`profiles.role === 'admin'`, read from the DB, never from client-controlled metadata) for admin routes.
- Ownership checks: a user can read only their own orders and entitlements. Always filter by `user_id = session.user.id`. Never trust an ID from the client alone.
- Roles are changed only by an existing admin or a manual DB operation. There is no self-service role escalation.
- The service-role key is used only for admin auth operations (e.g. inviting an admin). It is never used for routine queries.

## 4. Database

- The app talks to Postgres **only from the server via Drizzle**. The Supabase anon key exists only for auth.
- **Enable RLS on every table** with no permissive policies for `anon` / `authenticated`, so the auto-generated Supabase REST API exposes nothing. Every new-table migration must include `ALTER TABLE … ENABLE ROW LEVEL SECURITY;` (see the `db-migration-runner` skill).
- Queries are parameterised through Drizzle. Never build SQL with string concatenation or template-interpolate user input outside Drizzle's `sql` tag.
- Migrations against production run only from CI or by an explicit owner instruction. Never use `drizzle-kit push` against production.

## 5. Input handling

- Every request body, query, route param and header we rely on is parsed with zod at the edge (`withRoute`). Unknown keys are stripped. String lengths are bounded (names ≤ 120, messages ≤ 2000, emails ≤ 254).
- Phone numbers are normalised to E.164 (`+234…`) server-side.
- Card content from the admin editor is rendered as **plain text**. Never use `dangerouslySetInnerHTML` for user- or admin-provided content.
- File uploads (phase 2, event photos) go to a private Supabase Storage bucket. Validate MIME type and size, and re-encode images. They are served through signed URLs or `next/image` from the trusted domain.

## 6. Abuse protection

- **Rate limits** (Upstash sliding window, keyed by IP + route, and also by user ID when signed in):

  | Route                   | Limit       |
  | ----------------------- | ----------- |
  | `POST /api/bookings`    | 5 / 10 min  |
  | `POST /api/checkout`    | 10 / 10 min |
  | auth OTP requests       | 5 / 15 min  |
  | `GET /api/games/*/deck` | 60 / 10 min |

  The webhook is not IP-rate-limited. It is authenticated by hash.

- **Turnstile** on the guest checkout (and on the booking form only if it is ever sent to `/api/bookings` again; today it opens WhatsApp and sends nothing to our server). Verify the token server-side before doing any work.
- Booking and contact forms include a hidden honeypot field.

## 7. Protecting paid content

- Full decks are served only by `GET /api/games/[gameKey]/deck` after an entitlement check. Responses use `Cache-Control: private, no-store` for anonymous requests and `private, max-age=300` for entitled ones.
- Never put full card data in:
  - `public/`;
  - static props;
  - client bundles;
  - seed fixtures imported by client code;
  - OG images.
- Demos use `is_sample = true` cards only.

## 8. HTTP security headers

Set them in `next.config.ts` `headers()` for all routes:

```
Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()
X-Frame-Options: DENY            (and CSP frame-ancestors 'none')
Content-Security-Policy:
  default-src 'self';
  script-src 'self' 'nonce-{nonce}' 'strict-dynamic' https://challenges.cloudflare.com;
  style-src 'self' 'unsafe-inline';
  img-src 'self' data: blob: https://*.supabase.co;
  font-src 'self';
  connect-src 'self' https://*.supabase.co wss://*.supabase.co https://vitals.vercel-insights.com;
  frame-src https://challenges.cloudflare.com;
  worker-src 'self' blob:;
  form-action 'self' https://checkout.flutterwave.com;
  base-uri 'self'; object-src 'none'
```

**Current decision (Next 16):** the CSP ships as `Content-Security-Policy-Report-Only` from `next.config.ts`, with `'unsafe-inline'` in `script-src` instead of a nonce. A nonce CSP forces every page to render dynamically, which defeats Cache Components/PPR (the static homepage is a core performance goal for mid-range Android). Options to enforce later: (a) a nonce in `proxy.ts` and accept dynamic rendering, or (b) hash-based CSP via `experimental.sri` once it is stable. TODO(owner): choose before launch (build order step 9). Checkout is a full-page redirect to Flutterwave, so no Flutterwave script is needed in `script-src`. If inline checkout is ever adopted, update the CSP deliberately and record that here.

## 9. Privacy

- Collect only what is needed:
  - bookings: name, email, phone, event details;
  - physical orders: shipping address;
  - digital-only orders: no address.
- Show a clear privacy notice (NDPA, the Nigeria Data Protection Act) linked from forms and checkout.
- Admin screens are `noindex` and never cached publicly.
- Analytics are cookie-less (Vercel Analytics). No third-party ad trackers.

## 10. Dependencies and supply chain

- Commit the lockfile. Use `pnpm install --frozen-lockfile` in CI.
- Run `pnpm audit --prod` in CI. Do not merge with high or critical advisories open in runtime dependencies.
- Before adding a package, check that it is maintained, its download count is reasonable, and its name is spelled correctly (typosquats).

## 11. Content safety

- All card content passes owner review before `active = true`. The admin editor requires an "approved by" field.
- Scripture text comes from public-domain translations (KJV / WEB) unless licensed text is provided.
- Do not show fabricated reviews, stats, or "X people are viewing this" style pressure tricks.
