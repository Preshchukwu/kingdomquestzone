---
description: Add a new API endpoint end-to-end (contract → schema → migration if needed → service → route → client → tests → docs) for Kingdom Quest Zone.
---

# Workflow: new API route

Use this workflow whenever a feature needs a new `src/app/api/**/route.ts` or a change to an existing one's contract.
Skills used: `api-route-scaffolder`, `db-migration-runner` (if the schema changes) and `flutterwave-integration` (if money is involved).

## 1. Define the contract

Write it in the task notes before writing code:

- **Method + path** (e.g. `POST /api/bookings`). Check that it doesn't duplicate a row in `.agents/rules/architecture.md` §8.
- **Access:** `public` | `user` | `admin`. For user routes, what ownership check applies?
- **Request:** body, query and params, with types and limits.
- **Response:** the `data` shape on success, and every error `code` + status it can return.
- **Side effects:** DB writes, emails, external calls (Flutterwave, Resend).
- **Abuse:** the rate-limit rule and whether Turnstile is required (`.agents/rules/security.md` §6).
- **Idempotency:** what happens if the same request arrives twice?

If any of these depends on a product decision not covered in `AGENTS.md`, stop and ask.

## 2. Schema and data (only if needed)

1. Load the `db-migration-runner` skill.
2. Edit `src/server/db/schema/*`, then run `pnpm db:generate --name <verb_noun>`.
3. Review the SQL. Add `ENABLE ROW LEVEL SECURITY` for new tables.
4. Run `pnpm db:migrate` locally, and `pnpm db:seed` if seeds changed.

## 3. Shared validation schema

Create or extend `src/lib/schemas/<domain>.ts` (client-safe zod), so the UI form and the server validate identically. Bound every string. Normalise phone numbers and emails in `.transform()`.

## 4. Service

Add or extend `src/server/services/<domain>.ts`:

- Typed input → typed output. Start the file with `import "server-only"`.
- Business rules live here.
- Throw `ApiError(code, status)` for expected failures.
- Put multi-step writes in `db.transaction`. Run emails and external calls **after** commit.
- Add a JSDoc line stating side effects and whether the function is idempotent.

## 5. Route handler

Load the `api-route-scaffolder` skill and create `src/app/api/<path>/route.ts` with `withRoute({ access, body|query|params, rateLimit, turnstile }, handler)`.

- The handler only calls the service and maps the result to the response type.
- Do **not** add `runtime`, `dynamic` or `revalidate` exports: Next 16 Cache Components rejects them. Non-GET handlers are dynamic and Node is the default runtime. For user-data GETs set `Cache-Control: private, no-store`.
- **Payments:** if the route creates or settles payments, follow the `flutterwave-integration` skill instead of inventing a flow.

## 6. Client integration

- Call the route with `apiFetch<T>()` from `src/lib/api.ts`. Never call raw `fetch` in components.
- Map error codes to friendly, on-brand messages. For example, `RATE_LIMITED` becomes "Whoa, slow down! Try again in a minute."
- Forms:
  - client-side zod validation with the shared schema;
  - a disabled + spinner state while submitting;
  - success celebration per `design-system.md` (confetti only for meaningful wins).

## 7. Tests

- **Unit** (`tests/unit/api/<name>.test.ts`): happy path, 422 validation, 401/403 access, 429 rate limit, each service `ApiError` mapped correctly.
- **Service tests:** business rules and idempotency (call twice and assert one effect).
- **E2E** (Playwright), if the route backs a user-facing flow: complete the flow in the browser once.

## 8. Document

- Add or update the row in `.agents/rules/architecture.md` §8 (route map).
- If you added env vars, update `src/env.ts` **and** `.env.example`.
- If a new rate-limit rule was added, update `security.md` §6.

## 9. Verify and report

1. Run `pnpm lint && pnpm typecheck && pnpm test && pnpm build`.
2. Do a manual `curl` smoke test against `pnpm dev`: one success, one validation failure, one unauthorised.
3. Summarise for the owner: the endpoint contract, files changed, tests added, and any open question or follow-up.
