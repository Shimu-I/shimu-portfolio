# Shimu's Portfolio

Next.js, TypeScript, Tailwind CSS, Supabase. Preferences: [docs/PREFERENCES.md](docs/PREFERENCES.md).

## Setup

1. `npm install`
2. Run the files in `supabase/migrations/` in order in the Supabase SQL editor.
3. Copy `.env.example` to `.env.local` and fill it in (anon key only, never service_role).
4. `npm run dev`
5. Commit the generated `package-lock.json`.

Deploy: import the repo in Vercel and add the same environment variables.

## Checks

`npm run lint`, `npm run typecheck`, `npm test`, then `npm run build && npm run test:e2e`.
