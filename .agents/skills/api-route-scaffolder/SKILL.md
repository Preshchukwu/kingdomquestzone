---
name: api-route-scaffolder
description: Scaffold or modify a Next.js App Router API route handler (src/app/api/**/route.ts) for Kingdom Quest Zone using the standard withRoute wrapper - zod validation, auth guards, rate limiting, typed JSON responses, error mapping and tests. Use whenever an endpoint is created or changed (except the Flutterwave webhook, which has its own template).
---

# API route scaffolder

Every route handler looks the same. It is a **thin edge** that parses input, checks access, calls one service, and returns JSON. The logic lives in `src/server/services/`.

Exception: `api/webhooks/flutterwave` uses the raw template in the `flutterwave-integration` skill, because it needs a raw-body, hash-authenticated flow.

## 0. One-time foundation (create if missing)

### `src/server/http/errors.ts`

```ts
import "server-only";

export type ApiErrorCode =
  | "BAD_REQUEST"
  | "VALIDATION_FAILED"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "RATE_LIMITED"
  | "BOT_CHECK_FAILED"
  | "PAYMENT_PROVIDER_UNAVAILABLE"
  | "INTERNAL";

export class ApiError extends Error {
  constructor(
    readonly code: ApiErrorCode,
    readonly status: number,
    message?: string,
    readonly details?: unknown,
  ) {
    super(message ?? code);
    this.name = "ApiError";
  }
}
```

### `src/server/http/route.ts`

```ts
import "server-only";
import { randomUUID } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { ApiError } from "./errors";
import { getSession, type Session } from "@/server/auth/session";
import { isAdmin } from "@/server/auth/roles";
import { rateLimit, type RateLimitRule } from "@/server/ratelimit";
import { verifyTurnstile } from "@/server/turnstile";
import { logger } from "@/server/logger";

type Access = "public" | "user" | "admin";

type RouteConfig<B extends z.ZodTypeAny, Q extends z.ZodTypeAny, P extends z.ZodTypeAny> = {
  access: Access;
  body?: B;
  query?: Q;
  params?: P;
  rateLimit?: RateLimitRule; // e.g. { id: "bookings", limit: 5, window: "10 m" }
  turnstile?: boolean; // expects body field `turnstileToken`
  maxBodyBytes?: number; // default 32 KB
};

type Ctx<B, Q, P> = {
  req: NextRequest;
  body: B;
  query: Q;
  params: P;
  session: Session | null; // non-null when access is "user" | "admin"
  requestId: string;
};

export function withRoute<
  B extends z.ZodTypeAny = z.ZodUndefined,
  Q extends z.ZodTypeAny = z.ZodUndefined,
  P extends z.ZodTypeAny = z.ZodUndefined,
  R = unknown,
>(config: RouteConfig<B, Q, P>, handler: (ctx: Ctx<z.infer<B>, z.infer<Q>, z.infer<P>>) => Promise<R>) {
  return async (req: NextRequest, segment: { params: Promise<Record<string, string>> }) => {
    const requestId = randomUUID();
    try {
      const session = await getSession();
      if (config.access !== "public" && !session) throw new ApiError("UNAUTHORIZED", 401);
      if (config.access === "admin" && !(await isAdmin(session!.user.id))) {
        throw new ApiError("FORBIDDEN", 403);
      }

      if (config.rateLimit) {
        const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
        const key = session ? `u:${session.user.id}` : `ip:${ip}`;
        const { success, reset } = await rateLimit(config.rateLimit, key);
        if (!success) throw new ApiError("RATE_LIMITED", 429, undefined, { retryAt: reset });
      }

      const params = config.params ? config.params.parse(await segment.params) : undefined;
      const query = config.query ? config.query.parse(Object.fromEntries(req.nextUrl.searchParams)) : undefined;

      let body: unknown = undefined;
      if (config.body) {
        const raw = await req.text();
        if (raw.length > (config.maxBodyBytes ?? 32_768)) throw new ApiError("BAD_REQUEST", 413);
        body = config.body.parse(raw ? JSON.parse(raw) : {});
      }

      if (config.turnstile) {
        const token = (body as { turnstileToken?: string } | undefined)?.turnstileToken;
        if (!token || !(await verifyTurnstile(token, req))) throw new ApiError("BOT_CHECK_FAILED", 400);
      }

      const data = await handler({ req, body, query, params, session, requestId } as never);
      return NextResponse.json({ ok: true, data }, { status: 200, headers: { "x-request-id": requestId } });
    } catch (err) {
      return toErrorResponse(err, requestId);
    }
  };
}

function toErrorResponse(err: unknown, requestId: string) {
  const headers = { "x-request-id": requestId };
  if (err instanceof z.ZodError) {
    return NextResponse.json(
      { ok: false, error: { code: "VALIDATION_FAILED", issues: z.flattenError(err) } },
      { status: 422, headers },
    );
  }
  if (err instanceof SyntaxError) {
    return NextResponse.json({ ok: false, error: { code: "BAD_REQUEST" } }, { status: 400, headers });
  }
  if (err instanceof ApiError) {
    if (err.status >= 500) logger.error({ event: "api.error", code: err.code, requestId });
    return NextResponse.json(
      { ok: false, error: { code: err.code, message: err.message, details: err.details } },
      { status: err.status, headers },
    );
  }
  logger.error({ event: "api.unhandled", requestId, err: err instanceof Error ? err.message : String(err) });
  return NextResponse.json({ ok: false, error: { code: "INTERNAL" } }, { status: 500, headers });
}
```

### Response contract (all routes)

```ts
// success
{ "ok": true, "data": <T> }
// failure
{ "ok": false, "error": { "code": ApiErrorCode, "message"?: string, "details"?: unknown, "issues"?: ZodFlatten } }
```

The client helper `src/lib/api.ts` exports `apiFetch<T>(path, init)`. It returns `T` or throws a typed `ApiClientError`. UI code never calls `fetch` directly for our own API.

## 1. Scaffolding a new route: steps

1. **Name it.** Use REST-ish, plural nouns: `/api/bookings`, `/api/games/[gameKey]/deck`, `/api/admin/orders/[id]`.
2. **Shared schema.** Put request schemas that the client form also uses in `src/lib/schemas/<domain>.ts` (client-safe). Server-only schemas can stay in the route file.
3. **Service first.** Add or extend a function in `src/server/services/<domain>.ts` with typed input and output. It throws `ApiError` for expected failures.
4. **Route file.** Create `src/app/api/<path>/route.ts` from the template below.
5. **Access, limits, bot check.** Pick `access`, a `rateLimit` rule (see `security.md` §6) and `turnstile` for public form posts.
6. **Tests.** Add `tests/unit/api/<name>.test.ts` covering:
   - the happy path;
   - validation 422;
   - auth 401 / 403;
   - rate-limit 429 (mock the limiter);
   - service errors mapped to the correct status.
7. **Document it.** Add a row to the route table in `.agents/rules/architecture.md` §8.
8. **Run the checks:** `pnpm lint && pnpm typecheck && pnpm test`.

## 2. Template

```ts
// src/app/api/bookings/route.ts
import { withRoute } from "@/server/http/route";
import { bookingRequestSchema } from "@/lib/schemas/booking";
import { createBooking } from "@/server/services/bookings";

export const POST = withRoute(
  {
    access: "public",
    body: bookingRequestSchema, // includes turnstileToken + honeypot `website`
    rateLimit: { id: "bookings", limit: 5, window: "10 m" },
    turnstile: true,
  },
  async ({ body, requestId }) => {
    const booking = await createBooking(body, { requestId }); // sends emails after insert
    return { id: booking.id, status: booking.status };
  },
);
```

Route with params and an ownership check:

```ts
// src/app/api/games/[gameKey]/deck/route.ts
import { z } from "zod";
import { withRoute } from "@/server/http/route";
import { getDeckForUser } from "@/server/services/games";

export const GET = withRoute(
  {
    access: "user",
    params: z.object({ gameKey: z.enum(["truth-or-dare", "kingdom-match"]) }),
    rateLimit: { id: "deck", limit: 60, window: "10 m" },
  },
  async ({ params, session }) => getDeckForUser(session!.user.id, params.gameKey), // throws FORBIDDEN without entitlement
);
```

Admin mutation:

```ts
// src/app/api/admin/orders/[id]/route.ts
export const PATCH = withRoute(
  {
    access: "admin",
    params: z.object({ id: z.string().uuid() }),
    body: z.discriminatedUnion("action", [
      z.object({ action: z.literal("mark_shipped"), trackingNote: z.string().max(200).optional() }),
      z.object({ action: z.literal("refund") }),
    ]),
  },
  async ({ params, body, session }) => updateOrderAsAdmin(params.id, body, session!.user.id),
);
```

## 3. Rules

- Only export the HTTP methods you implement. Next.js returns 405 for the rest.
- Never read `req.json()` directly. Go through `withRoute` so size limits and zod parsing always apply.
- Use `z.object(...).strict()` for admin bodies. Use plain objects (unknown keys stripped) for public bodies.
- Never return raw DB rows. Map them to a response type and leave out internal fields (`payload`, `error`, other users' data).
- Set caching explicitly:
  - route handlers with non-GET methods are always dynamic; never add `runtime`/`dynamic` segment exports (Cache Components rejects them, and Node is already the default runtime);
  - GETs for user data: `Cache-Control: private`.
- Side effects (email, webhooks out) happen after the DB commit, inside the service.
- Do not call our own API from server code. Call the service.

## 4. Test skeleton

```ts
import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

vi.mock("@/server/auth/session", () => ({ getSession: vi.fn(async () => null) }));
vi.mock("@/server/ratelimit", () => ({ rateLimit: vi.fn(async () => ({ success: true, reset: 0 })) }));
vi.mock("@/server/turnstile", () => ({ verifyTurnstile: vi.fn(async () => true) }));
vi.mock("@/server/services/bookings", () => ({ createBooking: vi.fn(async () => ({ id: "b1", status: "new" })) }));

import { POST } from "@/app/api/bookings/route";

const call = (body: unknown) =>
  POST(new NextRequest("http://test/api/bookings", { method: "POST", body: JSON.stringify(body) }), {
    params: Promise.resolve({}),
  });

describe("POST /api/bookings", () => {
  it("rejects an invalid body with 422", async () => {
    const res = await call({ fullName: "" });
    expect(res.status).toBe(422);
  });
  // happy path, 429, bot check failure, honeypot …
});
```
