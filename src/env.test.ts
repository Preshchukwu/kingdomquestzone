import { afterEach, describe, expect, it, vi } from "vitest";

async function freshEnv() {
  vi.resetModules();
  return (await import("./env")).env;
}

describe("env", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("lets the database work with only the Supabase keys set", async () => {
    vi.stubEnv("SKIP_ENV_VALIDATION", "");
    vi.stubEnv("DATABASE_URL", "postgresql://u:p@db.example.com:6543/postgres");
    vi.stubEnv("FLW_SECRET_KEY", "");
    const env = await freshEnv();
    expect(env.DATABASE_URL).toBe("postgresql://u:p@db.example.com:6543/postgres");
  });

  it("names the service when a key is missing", async () => {
    vi.stubEnv("SKIP_ENV_VALIDATION", "");
    vi.stubEnv("FLW_SECRET_KEY", "");
    const env = await freshEnv();
    expect(() => env.FLW_SECRET_KEY).toThrow(/FLW_SECRET_KEY \(Flutterwave\) is missing or invalid/);
  });

  it("rejects a malformed value", async () => {
    vi.stubEnv("SKIP_ENV_VALIDATION", "");
    vi.stubEnv("DATABASE_URL", "not a url");
    const env = await freshEnv();
    expect(() => env.DATABASE_URL).toThrow(/DATABASE_URL \(Supabase \(database\)\)/);
  });
});
