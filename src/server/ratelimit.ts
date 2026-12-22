import "server-only";

import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

import { env } from "@/env";

type Window = Parameters<typeof Ratelimit.slidingWindow>[1];

export type RateLimitRule = { id: string; limit: number; window: Window };

let redis: Redis | undefined;
const limiters = new Map<string, Ratelimit>();

function limiterFor(rule: RateLimitRule): Ratelimit {
  const key = `${rule.id}:${rule.limit}:${rule.window}`;
  let limiter = limiters.get(key);
  if (!limiter) {
    redis ??= new Redis({ url: env.UPSTASH_REDIS_REST_URL, token: env.UPSTASH_REDIS_REST_TOKEN });
    limiter = new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(rule.limit, rule.window),
      prefix: `kq:rl:${rule.id}`,
      analytics: false,
    });
    limiters.set(key, limiter);
  }
  return limiter;
}

/** Sliding-window limit (security.md §6). `identifier` is `u:<userId>` or `ip:<ip>`. */
export async function rateLimit(rule: RateLimitRule, identifier: string) {
  const { success, reset, remaining } = await limiterFor(rule).limit(identifier);
  return { success, reset, remaining };
}

/** Shared rules, so limits live in one place. */
export const RULES = {
  bookings: { id: "bookings", limit: 5, window: "10 m" },
  checkout: { id: "checkout", limit: 10, window: "10 m" },
  deck: { id: "deck", limit: 60, window: "10 m" },
} as const satisfies Record<string, RateLimitRule>;
