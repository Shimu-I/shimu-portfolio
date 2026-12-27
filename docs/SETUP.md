# Setup guide

## Run it locally

1. `npm install`
2. Run the files in `supabase/migrations/` in order in the Supabase SQL editor.
3. Copy `.env.example` to `.env.local` and fill it in (anon key only, never service_role).
4. `npm run dev`
5. Commit the generated `package-lock.json`.

## Admin

`/admin` is for one account. To set it up:

1. In Supabase, under Authentication, turn off new sign-ups, then add your user with an email and a strong password.
2. In the SQL editor, run `insert into public.admins select id from auth.users where email = 'YOUR EMAIL';`

Every admin page and action must call `requireAdmin()` from `lib/auth.ts` first. The database checks again: only accounts in `admins` can write.

Projects and certificates are edited at `/admin`: add, edit, reorder, hide and delete (nothing changes on the site until you publish), preview, undo delete, earlier versions and uploads (pictures and PDFs up to 4 MB). What can be edited is described in `lib/collections.ts`.

The dashboard shows real counts and recent changes. **Live preview** splits the editor and the site side by side. **Design** shows every page on a computer, a tablet or a phone, and changes how it looks there. Computers with tablets, and phones (up to 680 px wide), keep their own sizes and layout. **Whole page** and **Colours and fonts** hold the options in `lib/design`; **Picked part** changes one thing on the page, by dragging or with its menus.

The top of the Home page (words, chips, buttons, counters, wallpaper and snowflakes) is edited at `/admin/hero`. Its defaults are in `lib/hero.ts`.

## Backup

The Dashboard has **Download a backup**: one JSON file with projects, certificates, settings, drafts and messages. Pictures and PDFs are in it as links.

## Deploy

Import the repo in Vercel and add the same environment variables.

## Checks

`npm run lint`, `npm run typecheck`, `npm test`, then `npm run build && npm run test:e2e`.

`DATABASE_URL=... npm run test:db` checks who can read and write, on an empty Postgres database (never the live one).
