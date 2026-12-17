# KOJOBYTE Technologies website — standing rules

@AGENTS.md

- ROADMAP.md is the source of truth. Read it before each phase.
- Work one phase at a time. Finish with lint, type-check and build, report results, then stop and wait for approval.
- Never invent facts: no made-up statistics, clients, awards, people, testimonials, URLs, emails or social links. Missing content = hidden section or clearly marked admin placeholder.
- Official product links: books.kojobyte.com, play.kojobyte.com, ride.kojobyte.com. All links live in the database, editable in admin.
- KOJOBYTE Nexus is Under Development everywhere it appears. Never describe planned features as available.
- News and Careers stay hidden until switched on. No CV upload, no application documents stored.
- Brand: colours and fonts from ROADMAP.md section 2 only. Wine (#A10E4D) never on navy.
- Never expose the Supabase service-role key to the client. Every admin action is checked on the server.
- Ask before adding any dependency not listed in ROADMAP.md section 10.
- Database changes only through new migration files; never edit an applied migration.
- Commit at the end of each phase with a clear message.

## Project notes

- Next.js 16.5 with `cacheComponents` on: no `Date.now()`/`new Date()` in prerendered server components without `"use cache"` (see `components/layout/footer.tsx`). `dynamicParams` is not available; unknown slugs call `notFound()`.
- Public content comes from Supabase via one cached query, `getSiteContent()` in `lib/content/queries.ts` (`"use cache"`, tag `site-content`). Admin writes must revalidate that tag. Mission, vision, values and innovation focus areas are static copy in `lib/data/company.ts`.
- The anon client (`lib/supabase/public.ts`) is for public reads only; RLS decides visibility. The service-role client (`lib/supabase/admin.ts`, `server-only`) is used only by validated server actions.
- Brand tokens live in `app/globals.css` (`@theme`, Tailwind v4).
- Empty media slots are hidden in production and shown as labelled placeholders in development (`lib/data/media.ts`).
- Admin: every page calls `requireAdminPage(area)` and every server action `requireAdminAction(area)` (`lib/auth/admin.ts`); writes use the admin's session client (`lib/supabase/server.ts`) so RLS applies. Log changes with `logAudit`; after content changes call `updateTag(CONTENT_TAG)`, otherwise `refresh()`. Admin pages export `instant = false`.
- Next.js 16 uses `proxy.ts` (not `middleware.ts`). Settings `privacy_policy`/`terms` are plain text (empty = draft shown); `logo`/`favicon` hold `{ media_id }`.
- News and Careers links also need published content (`PUBLISHED_NEWS_COUNT` / `OPEN_VACANCY_COUNT` in `lib/data/navigation.ts`, wired up in Phase 9).
- SEO: every public page builds its metadata with `pageMetadata()` (`lib/seo/metadata.ts`); share images come from `opengraph-image.tsx` files (`lib/seo/og-image.tsx`).
- Security headers (CSP without nonces — PPR cannot use nonces — HSTS, frame denial) and the www redirect live in `next.config.ts`. New third-party embeds or hosts must be added to the CSP.
- Animation: `components/ui/reveal.tsx` (CSS + one IntersectionObserver). Framer Motion was removed for performance; heroes and above-the-fold content are never animated.

- Hosted Supabase gives API roles no default table privileges: every new table needs explicit `grant`s for anon / authenticated / service_role in its migration (see `20261217090000_explicit_table_grants.sql`).
