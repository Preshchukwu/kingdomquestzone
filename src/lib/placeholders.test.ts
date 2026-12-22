import { afterEach, describe, expect, it, vi } from "vitest";

async function load() {
  vi.resetModules();
  return (await import("./placeholders")).SHOW_PLACEHOLDERS;
}

describe("SHOW_PLACEHOLDERS", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("is off on the production deployment (no fabricated social proof)", async () => {
    vi.stubEnv("VERCEL_ENV", "production");
    expect(await load()).toBe(false);
  });

  it("is on for preview deployments and local development", async () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    expect(await load()).toBe(true);
    vi.stubEnv("VERCEL_ENV", "");
    expect(await load()).toBe(true);
  });
});
