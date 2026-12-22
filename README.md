# Kingdom Quest Zone

Marketing site, shop and web games for Kingdom Quest Zone (@kingdomquestzone).
**Agents and contributors: start with [AGENTS.md](AGENTS.md).**

## Quick start

```bash
pnpm install
cp .env.example .env.local     # fill in real values as services are set up
pnpm dev                       # http://localhost:3000
```

The homepage runs without any secrets. Booking, checkout and games need Supabase, Upstash, Resend, Turnstile and Flutterwave keys.

## Database

Needs Supabase: either local (`npx supabase start`, which requires Docker Desktop) or a hosted project.

```bash
pnpm db:migrate   # applies drizzle/*.sql over DATABASE_URL_DIRECT
pnpm db:seed      # sample cards + inactive placeholder products (never runs in production)
```

## Checks (definition of done)

```bash
pnpm lint && pnpm typecheck && pnpm test && pnpm build
```

Set `SKIP_ENV_VALIDATION=1` in CI for these if real env vars are not available.
