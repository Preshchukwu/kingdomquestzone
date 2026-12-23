import { z } from "zod";

/**
 * Validated environment. Server values are read only from server code (src/server/**).
 * Each key is checked the first time it is read, so a service works as soon as its own keys exist.
 * Set SKIP_ENV_VALIDATION=1 to lint/typecheck/build without secrets (CI only).
 */
const serverSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  DATABASE_URL: z.url(),
  DATABASE_URL_DIRECT: z.url(),
  FLW_SECRET_KEY: z.string().min(1),
  FLW_SECRET_HASH: z.string().min(16),
  RESEND_API_KEY: z.string().min(1),
  EMAIL_FROM: z.string().min(3),
  EMAIL_ADMIN_TO: z.email(),
  UPSTASH_REDIS_REST_URL: z.url(),
  UPSTASH_REDIS_REST_TOKEN: z.string().min(1),
  TURNSTILE_SECRET_KEY: z.string().min(1),
});

const clientSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.url(),
  NEXT_PUBLIC_SUPABASE_URL: z.url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
  NEXT_PUBLIC_TURNSTILE_SITE_KEY: z.string().min(1),
});

// NEXT_PUBLIC_* must be referenced literally so Next.js can inline them in client bundles.
const clientValues = {
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  NEXT_PUBLIC_TURNSTILE_SITE_KEY: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
};

type ServerEnv = z.infer<typeof serverSchema>;
type ClientEnv = z.infer<typeof clientSchema>;
export type Env = ServerEnv & ClientEnv;

const skip = process.env.SKIP_ENV_VALIDATION === "1";
const isServer = typeof window === "undefined";

/** Which service each key belongs to, so a missing-key error says what to set up. */
const SERVICE: Partial<Record<keyof Env, string>> = {
  SUPABASE_SERVICE_ROLE_KEY: "Supabase",
  DATABASE_URL: "Supabase (database)",
  DATABASE_URL_DIRECT: "Supabase (database)",
  NEXT_PUBLIC_SUPABASE_URL: "Supabase",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "Supabase",
  FLW_SECRET_KEY: "Flutterwave",
  FLW_SECRET_HASH: "Flutterwave",
  RESEND_API_KEY: "Resend",
  EMAIL_FROM: "Resend",
  EMAIL_ADMIN_TO: "Resend",
  UPSTASH_REDIS_REST_URL: "Upstash",
  UPSTASH_REDIS_REST_TOKEN: "Upstash",
  TURNSTILE_SECRET_KEY: "Cloudflare Turnstile",
  NEXT_PUBLIC_TURNSTILE_SITE_KEY: "Cloudflare Turnstile",
};

/**
 * Validates ONE key, the first time it is read. Each service only needs its own keys, so the database
 * works as soon as the Supabase keys exist, before Flutterwave, Resend or Upstash are set up.
 */
function load(key: keyof Env): Env[keyof Env] {
  const isClientKey = key in clientSchema.shape;
  const raw = isClientKey ? clientValues[key as keyof typeof clientValues] : process.env[key];
  if (skip) return raw as Env[keyof Env];

  const schema = isClientKey ? clientSchema.shape[key as keyof ClientEnv] : serverSchema.shape[key as keyof ServerEnv];
  if (!schema) return raw as Env[keyof Env];
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    const service = SERVICE[key] ? ` (${SERVICE[key]})` : "";
    throw new Error(
      `Environment variable ${key}${service} is missing or invalid: ${parsed.error.issues[0]?.message ?? "invalid"}. ` +
        "Add it to .env.local (and to Vercel's Environment Variables).",
    );
  }
  return parsed.data as Env[keyof Env];
}

const cached = new Map<string, Env[keyof Env]>();

/** Lazily validated per key on first access, so pages and services only need the keys they use. */
export const env = new Proxy({} as Env, {
  get(_target, key: string) {
    if (!isServer && !key.startsWith("NEXT_PUBLIC_")) {
      throw new Error(`Server env "${key}" accessed on the client`);
    }
    if (!cached.has(key)) cached.set(key, load(key as keyof Env));
    return cached.get(key);
  },
});
