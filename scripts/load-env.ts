import { config } from "dotenv";

/**
 * Loads env files the way Next.js does for local work: .env.local first (your private keys), then .env.
 * Import this first in any script that runs outside Next (migrations, seed, drizzle-kit).
 */
config({ path: [".env.local", ".env"], quiet: true });
