/**
 * Content placeholders (`TODO(content)`: event photos, testimonials, stats) render in development
 * and preview deployments only, NEVER on the production deployment (AGENTS.md "No fabricated social
 * proof"). VERCEL_ENV is set by Vercel at build and runtime; it is a platform variable, so it is read
 * directly instead of through src/env.ts (which would force secret validation on static pages).
 */
export const SHOW_PLACEHOLDERS = process.env.VERCEL_ENV !== "production";
