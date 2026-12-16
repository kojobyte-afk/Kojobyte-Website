# KOJOBYTE Technologies — kojobyte.com

Official corporate website for KOJOBYTE Technologies. The full specification is in [ROADMAP.md](ROADMAP.md); standing rules for Claude Code are in [CLAUDE.md](CLAUDE.md).

## Stack

Next.js 16 (App Router, TypeScript, Cache Components) · Tailwind CSS 4 · Zod · Supabase (PostgreSQL, Auth, Storage).

Going live: see [DEPLOYMENT.md](DEPLOYMENT.md).

## Getting started

All website content is read from Supabase, so a database is required, including for `npm run build`.

**Local (needs Docker):**

```bash
npm install
npx supabase start            # local Postgres, Auth, Storage; applies migrations + seed.sql
npx supabase status -o env    # copy API_URL, ANON_KEY, SERVICE_ROLE_KEY into .env.local
cp .env.example .env.local
npm run dev                   # http://localhost:3000
```

Reset the local database (re-runs every migration and the seed): `npx supabase db reset`.

**Hosted Supabase project:**

```bash
npx supabase link --project-ref <your-project-ref>
npx supabase db push          # applies supabase/migrations
psql "<connection string>" -f supabase/seed.sql   # once, to load the 3 divisions and 6 products
```

Then set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` and `IP_HASH_SALT` in `.env.local` (and in Vercel for production).

**First admin account.** Admin sign-up is disabled; the first Super Admin is created once from the command line, and everyone else is invited from **Admin → Users**:

```bash
node --env-file=.env.local scripts/create-super-admin.mjs --email you@example.com --name "Your Name"
```

It asks for a password (at least 12 characters), or reads `SUPER_ADMIN_PASSWORD`, and refuses to run if a Super Admin already exists. Sign in at `/admin/login`.

**Email (invitations and password resets).** Locally, emails are caught by Mailpit at http://127.0.0.1:54324. On the hosted project:

- Authentication → URL Configuration: set the Site URL to `https://kojobyte.com` and add `https://kojobyte.com/admin/auth/confirm` to the redirect URLs.
- Authentication → Email Templates: paste `supabase/templates/invite.html` into "Invite user" and `supabase/templates/recovery.html` into "Reset password". These links go to `/admin/auth/confirm`, which verifies the token on the server.
- Authentication → Providers → Email: turn off "Allow new users to sign up"; set the minimum password length to 12.
- Set up custom SMTP (the built-in sender is rate-limited and meant for testing only).

**Check Row Level Security** (anonymous visitors can read only published content and write nothing):

```bash
node --env-file=.env.local scripts/verify-rls.mjs
```

Checks before every commit:

```bash
npm run lint
npx tsc --noEmit
npm run build
```

## Structure

```
app/(website)/   public pages: home, about, businesses, products, innovation, contact, legal
app/actions/     server actions (contact form)
app/admin/       admin: login, password set/reset, (panel)/ pages, actions/ (every action re-checks the role)
proxy.ts         refreshes the admin session and sends signed-out visitors to /admin/login
components/      layout, navigation, home, businesses, products, media, sections, forms, ui, admin
lib/content/     cached Supabase query for all public content (cache tag "site-content")
lib/data/        async accessors (divisions, products, settings, navigation, media) + static company copy
lib/supabase/    public (anon) client, admin session client (server.ts) and server-only service-role client
lib/auth/        roles, getCurrentAdmin, requireAdminPage / requireAdminAction
lib/admin/       audit logging, action results, media helpers
supabase/        config, migrations/, seed.sql, templates/ (auth emails)
scripts/         verify-rls.mjs, create-super-admin.mjs
lib/validation/  Zod schemas
lib/seo/         page metadata, share images, structured data
assets/fonts/    optional brand fonts for share images
```

## Status

| Phase | Status |
|---|---|
| 1. Project setup | Done |
| 2. Design system | Done |
| 3. Homepage (static data) | Done |
| 4. Division, product and company pages | Done |
| 5. Contact form | Done |
| 6. Supabase backend | Done |
| 7. Admin dashboard | Done |
| 8. SEO, testing and launch | Code done (metadata, share images, structured data, CSP/HSTS, www redirect, Lighthouse). Launch steps in DEPLOYMENT.md |
| 9. News and Careers | After launch |

## Admin roles

| Role | Can use |
|---|---|
| Super Admin | Everything, including Users and the audit log |
| Content Admin | Businesses, products, media library, homepage media, settings |
| Enquiry Admin | Enquiries |

Roles are enforced three times: the page (`requireAdminPage`), the server action (`requireAdminAction`) and the database (Row Level Security). Uploads go straight from the browser to Supabase Storage with a one-time signed URL (Vercel limits request bodies to about 4.5 MB); the server then checks the stored file's real type and size before adding it to the library.

Next.js 16 renamed `middleware.ts` to `proxy.ts`; this project uses `proxy.ts`.

## Content still to supply

Official email address, social media links, logo files, photos and videos for every media slot, School Management System link, final privacy policy and terms text.
