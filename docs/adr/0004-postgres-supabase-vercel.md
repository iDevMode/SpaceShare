# Postgres on Supabase, hosted on Vercel

Keep the existing Next.js + Prisma code, but move the database from SQLite to Postgres on Supabase and deploy on Vercel. SQLite can't persist on Vercel's serverless runtime, and Supabase gives managed Postgres (plus storage for Venue photos) without running servers.

## Considered Options

- Keep SQLite on a single VPS: rejected, it adds server upkeep and blocks Vercel.
- Neon or Vercel Postgres: viable; Supabase chosen because it also covers file storage and is already connected.
