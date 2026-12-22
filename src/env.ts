import { z } from "zod";

/**
 * Validated environment. Server values are read only from server code (src/server/**).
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

function format(error: z.ZodError) {
  return error.issues.map((i) => `  - ${i.path.join(".")}: ${i.message}`).join("\n");
}

function load(): Env {
  if (skip) return { ...process.env, ...clientValues } as unknown as Env;

  const client = clientSchema.safeParse(clientValues);
  if (!client.success) {
    throw new Error(`Invalid public environment variables:\n${format(client.error)}`);
  }
  if (!isServer) return client.data as Env;

  const server = serverSchema.safeParse(process.env);
  if (!server.success) {
    throw new Error(`Invalid server environment variables:\n${format(server.error)}`);
  }
  return { ...server.data, ...client.data };
}

let cached: Env | undefined;

/**
 * Lazily validated on first property access, so purely static pages render
 * before secrets exist, while any code path that needs a secret fails loudly.
 */
export const env = new Proxy({} as Env, {
  get(_target, key: string) {
    if (!isServer && !key.startsWith("NEXT_PUBLIC_")) {
      throw new Error(`Server env "${key}" accessed on the client`);
    }
    cached ??= load();
    return cached[key as keyof Env];
  },
});
