# Launch checklist — kojobyte.com

Everything in the code is ready. These steps need the company's own accounts (Vercel, Supabase, the domain registrar) and are done once.

## 1. Production Supabase

1. Create a project at supabase.com (region close to Ghana, e.g. `eu-west`), with a strong database password kept in a password manager.
2. Link and apply the schema, then load the content once:
   ```bash
   npx supabase login
   npx supabase link --project-ref <project-ref>
   npx supabase db push --remote --include-seed   # schema + the 3 divisions and 6 products
   ```
3. **Authentication → URL Configuration**: Site URL `https://kojobyte.com`; redirect URL `https://kojobyte.com/admin/auth/confirm`.
4. **Authentication → Providers → Email**: turn off "Allow new users to sign up"; minimum password length 12.
5. **Authentication → Email Templates** (on the free plan these unlock once custom SMTP from step 6 is connected; do both before inviting any admin, because the default links are not accepted by `/admin/auth/confirm`): paste `supabase/templates/invite.html` into "Invite user", `supabase/templates/recovery.html` into "Reset password" and `supabase/templates/email_change.html` into "Change email address" (subjects: "You have been invited to the KOJOBYTE admin" / "Reset your KOJOBYTE admin password" / "Confirm your new KOJOBYTE admin email").
6. **Authentication → SMTP**: connect a real email sender (the built-in one is for testing and heavily rate-limited).
7. From **Project Settings → API** copy the URL, `anon` key and `service_role` key.

## 2. Vercel

1. Push this repository to GitHub and import it in Vercel (framework: Next.js; no other settings).
2. Environment variables (Production and Preview):
   | Name | Value |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `anon` key |
   | `SUPABASE_SERVICE_ROLE_KEY` | `service_role` key (server only — never prefix with `NEXT_PUBLIC_`) |
   | `IP_HASH_SALT` | a long random string, e.g. `openssl rand -hex 32` |
3. Deploy. The build reads content from Supabase, so step 1 must be done first.

## 3. Domain, HTTPS and www

1. Vercel → Project → **Domains**: add `kojobyte.com` and `www.kojobyte.com`; set `www` to redirect to `kojobyte.com`.
2. At the domain registrar, create the DNS records Vercel shows (an `A` record for the apex and a `CNAME` for `www`).
3. Vercel issues the SSL certificate automatically. The app also redirects `www` → `kojobyte.com` (`next.config.ts`) and sends HSTS.
4. Leave `books.`, `play.` and `ride.kojobyte.com` records untouched — those products run elsewhere.

## 4. First Super Admin (production)

```bash
node --env-file=.env.production.local scripts/create-super-admin.mjs --email <real-address> --name "<Full Name>"
```
Use a file holding the production keys only on your own machine, and delete it afterwards. Then sign in at https://kojobyte.com/admin/login and invite the other admins from **Users**.

## 5. Checks after going live

- [ ] Every page loads: `/`, `/about`, `/businesses`, the three division pages, the six product pages, `/innovation`, `/contact`, `/privacy-policy`, `/terms`; an unknown URL shows the 404 page.
- [ ] `https://www.kojobyte.com/about` redirects to `https://kojobyte.com/about`.
- [ ] Send a test message through `/contact`; it appears in **Admin → Enquiries**; then archive it.
- [ ] Change a product description in the admin and see it on the site; change it back.
- [ ] `node --env-file=.env.production.local scripts/verify-rls.mjs` passes.
- [ ] PageSpeed Insights (pagespeed.web.dev) on mobile for `/`, a division page and a product page: 90+ in all four categories.
- [ ] Open the site in Chrome, Safari (iPhone), Firefox and Edge.
- [ ] Submit `https://kojobyte.com/sitemap.xml` in Google Search Console.
- [ ] Share a page link (e.g. in WhatsApp) and check the preview image appears.

## Content still to supply

Official email, social links, logo files (then upload logo and favicon in **Admin → Settings**), photos and videos for the homepage slots, School Management System link, final Privacy Policy and Terms text, and optionally the brand font files in `assets/fonts/` for share images.
