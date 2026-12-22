import "server-only";

import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

import { getSession, type Session } from "@/server/auth/session";
import { isAdmin } from "@/server/auth/roles";
import { logger } from "@/server/logger";
import { rateLimit, type RateLimitRule } from "@/server/ratelimit";
import { verifyTurnstile } from "@/server/turnstile";
import { ApiError } from "./errors";

type Access = "public" | "user" | "admin";

type RouteConfig<B extends z.ZodType | undefined, Q extends z.ZodType | undefined, P extends z.ZodType | undefined> = {
  access: Access;
  body?: B;
  query?: Q;
  params?: P;
  rateLimit?: RateLimitRule;
  /** Expects a `turnstileToken` field in the parsed body. */
  turnstile?: boolean;
  /** Default 32 KB. */
  maxBodyBytes?: number;
};

type Infer<T> = T extends z.ZodType ? z.infer<T> : undefined;

type Ctx<B, Q, P, A extends Access> = {
  req: NextRequest;
  body: Infer<B>;
  query: Infer<Q>;
  params: Infer<P>;
  session: A extends "public" ? Session | null : Session;
  requestId: string;
};

type Segment = { params: Promise<Record<string, string | string[]>> };

/**
 * Standard route wrapper (api-route-scaffolder skill): access → rate limit → parse → bot check → handler.
 * Responses: { ok: true, data } | { ok: false, error: { code, message?, details?, issues? } }
 */
export function withRoute<
  A extends Access,
  B extends z.ZodType | undefined = undefined,
  Q extends z.ZodType | undefined = undefined,
  P extends z.ZodType | undefined = undefined,
  R = unknown,
>(config: RouteConfig<B, Q, P> & { access: A }, handler: (ctx: Ctx<B, Q, P, A>) => Promise<R>) {
  return async (req: NextRequest, segment: Segment): Promise<NextResponse> => {
    const requestId = crypto.randomUUID();
    try {
      const session = config.access === "public" ? await getSession().catch(() => null) : await getSession();
      if (config.access !== "public" && !session) throw new ApiError("UNAUTHORIZED", 401);
      if (config.access === "admin" && !(session && (await isAdmin(session.user.id)))) {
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
        if (raw.length > (config.maxBodyBytes ?? 32_768)) throw new ApiError("PAYLOAD_TOO_LARGE", 413);
        body = config.body.parse(raw ? JSON.parse(raw) : {});
      }

      if (config.turnstile) {
        const token = (body as { turnstileToken?: string } | undefined)?.turnstileToken;
        const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
        if (!token || !(await verifyTurnstile(token, ip))) throw new ApiError("BOT_CHECK_FAILED", 400);
      }

      const data = await handler({ req, body, query, params, session, requestId } as Ctx<B, Q, P, A>);
      return NextResponse.json({ ok: true, data }, { status: 200, headers: { "x-request-id": requestId } });
    } catch (err) {
      return toErrorResponse(err, requestId);
    }
  };
}

function toErrorResponse(err: unknown, requestId: string): NextResponse {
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
