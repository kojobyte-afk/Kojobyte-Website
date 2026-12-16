
## KOJOBYTE Technologies website — Claude Code roadmap v2

Dec 15, 2026 · @KOJOBYTE

### How to use this document

This is the master build specification for kojobyte.com, written for Claude Code. Export it as Markdown, save it in the project root as ROADMAP.md, and tell Claude Code to read it before every phase. Section 14 holds the standing rules and the first prompt to paste.

The approved visual reference is the KOJOBYTE official website design canvas (homepage + site map). Where this document and the design disagree, this document wins on content and structure; the design wins on layout and look.

Changes from roadmap v1
- Six products instead of five: KOJOBYTE Books and KOJOBYTE Play are separate products.
- KOJOBYTE Ride's official link is https://ride.kojobyte.com.
- News & Insights and Careers are built later and stay hidden at launch. No CV upload.
- The homepage carries picture and video placeholders (section 6), managed from the admin dashboard.
- A homepage gallery section, "KOJOBYTE in action", replaces the News section at launch.

### 1. Project overview

Build a premium, responsive corporate website for KOJOBYTE Technologies at https://kojobyte.com, with a content management system so authorised admins can update content without touching code. It is the official digital identity of the company: who we are, our three business divisions, our six products, and a single point for enquiries and partnerships.

Objectives
- Establish KOJOBYTE Technologies as a serious, internationally minded technology brand.
- Present the three business divisions and six products professionally, each linking to its live platform.
- Provide a central contact point for enquiries and partnerships.
- Give admins a secure dashboard to manage divisions, products, media, enquiries and settings.
- Keep the architecture expandable so new divisions, products, News and Careers can be switched on later.
- Meet good standards for SEO, accessibility and performance.

### 2. Corporate identity
- Corporate name: KOJOBYTE Technologies
- Canonical URL: https://kojobyte.com (www and other hostnames redirect here)
- Tagline: Building Technology. Empowering Possibilities.
- Positioning: A technology-driven organisation developing practical digital solutions across education, mobility and transportation, and business technology.
- Location / contact: Accra, Ghana · 0505 916 992 · official email to be supplied

Colours
| Token | Hex | Use |
|---|---|---|
| primary | #0A0195 | Brand blue: buttons, links, Innovation band |
| accent | #A10E4D | Wine: eyebrow labels, status badges. Light backgrounds only |
| navy | #05014A | Hero, contact banner, footer |
| background | #F8FAFC | Page background |
| surface | #FFFFFF | Cards and content sections |
| text | #141433 | Body text |
| muted | #3A3F5C | Secondary text |
| border | #E4E7EF | Card and divider lines |


Accessibility: never place wine text on navy; keep all text at 4.5:1 contrast or better.

Typography
- Headings: Manrope 700–800
- Body, navigation and buttons: Inter 400–600
- Load with next/font/google.

Design principles: minimalist, premium, professional, modern, clean and spacious, consistent across desktop, tablet and mobile. No heavy gradients, oversized animations, random icons, emoji or generic template looks. Framer Motion only for subtle fades and reveals, respecting prefers-reduced-motion.

### 3. Business structure

KOJOBYTE Technologies is the parent brand with three divisions and six products. Each product has a page on kojobyte.com that links out to its live platform. External links are stored in the database and editable in the admin; never hard-code them.
| Division | Product | Status at launch | Product page | External link |
|---|---|---|---|---|
| 01 Education | KOJOBYTE Publications | Active | /products/kojobyte-publications | None (books are presented on the page) |
| 01 Education | KOJOBYTE Books | Active | /products/kojobyte-books | https://books.kojobyte.com |
| 01 Education | KOJOBYTE Play | Active | /products/kojobyte-play | https://play.kojobyte.com |
| 01 Education | School Management System | Set in admin | /products/school-management-system | Set in admin (empty = no button) |
| 02 Mobility & Transportation | KOJOBYTE Ride | Active | /products/kojobyte-ride | https://ride.kojobyte.com |
| 03 Business Technology | KOJOBYTE Nexus | Under Development | /products/kojobyte-nexus | Early-access enquiry form |


Product descriptions
- KOJOBYTE Publications: curriculum-aligned Computing and Digital Technology textbooks, workbooks, Teacher's Guides and instructional materials.
- KOJOBYTE Books: the digital home of the textbooks: access-code activation, protected reader, lesson videos and teacher resources.
- KOJOBYTE Play: interactive learning games and children's educational content that make learning engaging.
- School Management System: simplifies school administration: students, staff, attendance, academic records, assessment and results, parent communication and reporting. CampuzCrib and Abura are product identities in this area, not separate companies.
- KOJOBYTE Ride: technology-enabled student transportation: online student and parent registration, QR-code student ID, pickup and drop-off scanning, journey monitoring.
- KOJOBYTE Nexus: an AI-powered business operating system under development (CRM, quotations and invoicing, AI marketing, automation, workflows, analytics). Always show the "Under Development" label; never present planned features as available.

### 4. Sitemap and routes

Public routes (live at launch)
| Route | Page |
|---|---|
| / | Homepage |
| /about | About KOJOBYTE |
| /businesses | All business divisions |
| /businesses/education | Education division |
| /businesses/mobility | Mobility & Transportation division |
| /businesses/business-technology | Business Technology division |
| /products/[slug] | One page per product (6 slugs, section 3) |
| /innovation | Innovation & Technology |
| /contact | Contact Us |
| /privacy-policy | Privacy Policy |
| /terms | Terms & Conditions |


Hidden at launch (built in Phase 9)
| Route | Shown when |
|---|---|
| /news, /news/[slug] | The admin turns on "Show News" and at least one article is published |
| /careers, /careers/[slug] | The admin turns on "Show Careers" and at least one vacancy is open |


While hidden, these routes return 404, and are left out of the menu, footer and sitemap.xml.

Admin routes (private)

/admin/login · /admin/dashboard · /admin/businesses · /admin/products · /admin/media · /admin/enquiries · /admin/settings · /admin/users. Later: /admin/news, /admin/careers.

### 5. Homepage specification

The homepage has 10 sections, in this order, matching the approved design canvas. All text below is the approved copy.
- Header (sticky). Logo (KOJOBYTE / TECHNOLOGIES lock-up) · Home · About · Our Businesses (dropdown: Education, Mobility & Transportation, Business Technology) · Innovation · Contact · "Contact Us" button. News and Careers links appear only when switched on. Mobile: slide-out menu.
- Hero (navy background). Eyebrow "KOJOBYTE Technologies · Accra, Ghana". Headline "BUILDING TECHNOLOGY. EMPOWERING POSSIBILITIES." Copy: "We develop innovative digital solutions, educational platforms and technology-driven services that empower people, businesses and communities." Buttons: "Explore Our Businesses" (/businesses), "Discover KOJOBYTE" (/about). Right side: showreel video (16:9) with play button, plus three small photos (classroom, Ride bus, team).
- Corporate introduction. Heading "Technology with Purpose. Innovation with Impact." Office/team photo (3:2) under the heading; intro paragraph and "About KOJOBYTE →" link.
- Business divisions. Eyebrow "Our Businesses", heading "Three divisions, one purpose". Three cards: image (16:10), division number, title, description, Explore button.
- EDUCATION: "Empowering learning through educational publishing, digital resources and education technology."
- MOBILITY & TRANSPORTATION: "Connecting people and creating smarter transportation experiences through technology."
- BUSINESS TECHNOLOGY: "Building intelligent digital tools that simplify business operations and drive growth."
- Featured products. Eyebrow "Featured Products", heading "Platforms we build and operate". Six cards, 3 per row on desktop: screenshot (16:9), division label + domain, name, short description, "Learn more →". Nexus card shows the "Under Development" badge and "Request early access →".
- Innovation (blue band). Heading "Driving Innovation Through Technology." Short paragraph, button to /innovation, six focus tiles (Software development, Artificial intelligence, Digital platforms, Education technology, Business automation, Technology-enabled services), then a wide product-demo video (21:9).
- What guides us. Mission, Vision and Core values cards. Replace with verified milestones only when the admin adds them; never show invented numbers.
- KOJOBYTE in action (gallery). Heading "Moments from our work". 4-column grid: one large photo (2×2), three square photos and one square short video. When News is switched on, a "Latest news" section (max 3 articles) appears above the gallery.
- Contact banner. "Let's Build the Future Together." / "Have a project, partnership idea or business enquiry? Connect with KOJOBYTE Technologies." Button "Contact Our Team".
- Footer. Logo, short description, address and phone, Company links, Businesses links, Products links (all six), Privacy Policy, Terms & Conditions, social links, "© [current year] KOJOBYTE Technologies. All Rights Reserved."

All sections must work at 375 px width: cards stack, the gallery becomes 2 columns, videos keep their aspect ratio.

### 6. Images and video

Every picture and video on the site is a managed media slot: the admin picks a file from the media library (or pastes a YouTube/Vimeo link for video) and it appears in place. Until something is chosen, the slot shows a neutral tinted box with its label in the admin preview and is hidden on the live site (no broken images, no grey boxes in production).
| Slot | Section | Type | Ratio |
|---|---|---|---|
| hero_video | Hero | Video + cover image | 16:9 |
| hero_photo_1–3 | Hero | Image | 4:3 |
| intro_photo | Introduction | Image | 3:2 |
| division image (×3) | Divisions | Image (from division record) | 16:10 |
| product screenshot (×6) | Products | Image (from product record) | 16:9 |
| demo_video | Innovation | Video + cover image | 21:9 |
| gallery_feature | Gallery | Image | 1:1 (2×2) |
| gallery_1–3 | Gallery | Image | 1:1 |
| gallery_video | Gallery | Video + cover image | 1:1 |


Video rules
- Show the cover image with a play button; load the player only after the visitor clicks (no autoplay with sound, no heavy embed on page load).
- Sources: YouTube or Vimeo link (preferred, uses youtube-nocookie.com), or an MP4 under 50 MB uploaded to Supabase Storage.
- Every video has a title used for the play button's accessible label, e.g. "Play KOJOBYTE showreel video".

Image rules
- Upload JPG, PNG or WebP up to 5 MB; serve through next/image with responsive sizes.
- Alt text is required on upload.
- Use only KOJOBYTE's own photos or properly licensed images.

### 7. Other pages

Division pages share one template: hero (title, one-line description, hero image), introduction, product cards for that division, areas of focus, contact banner.
- /businesses/education: Publications, Books, Play, School Management System. Areas of focus: curriculum-aligned publishing, digital learning, education management.
- /businesses/mobility: KOJOBYTE Ride, QR-code student identification and scanning, parent registration, and a "Visit KOJOBYTE Ride" button to https://ride.kojobyte.com.
- /businesses/business-technology: KOJOBYTE Nexus with a clear "KOJOBYTE NEXUS — UNDER DEVELOPMENT" banner, the business problems it targets, planned capabilities labelled "Planned", and an early-access form (stored as an enquiry, category Business Technology).

Product pages (/products/[slug]) share one template: hero with logo, name, status badge and external-link button (hidden if no link); overview; features list from product_features; screenshot gallery and optional video; related products from the same division; contact banner.

/about: company overview; mission ("To develop practical, innovative and accessible technology solutions that empower individuals, businesses and communities."); vision ("To become a leading technology-driven organisation delivering transformative solutions across industries in Africa and beyond."); core values (Innovation, Integrity, Excellence, Practicality, Collaboration, Impact); our approach; optional Leadership section managed in the CMS (hidden while empty; no fictional people).

/innovation: six focus areas (Software development, Artificial intelligence, Digital platforms, Education technology, Business automation, Technology-enabled services), each with a short honest description and a link to the related product. No invented labs, patents or achievements.

/contact: enquiry types, contact form, phone 0505 916 992, Accra address, official email and verified social links once supplied (hidden until then).
- Form fields: full name, email, phone (optional), enquiry category, subject, message.
- Categories: General enquiry, Business partnership, Education, Mobility & Transportation, Business Technology, Other. (Careers is added when Careers is switched on.)
- Server-side validation (Zod), honeypot field + rate limit (5 per IP per hour), success message, stored in enquiries.

/privacy-policy and /terms: editable text pages from site settings. The privacy policy must explain what the contact form collects, why, how long it is kept, and how to ask for deletion, in line with Ghana's Data Protection Act, 2012 (Act 843).

### 8. News and Careers (deferred)

Neither is part of the launch build. Both are built in Phase 9, after launch, behind on/off switches in site settings (show_news, show_careers, both off by default).

News & Insights (Phase 9a): listing page, article page, featured image, categories, publish date, SEO slug, related articles, social sharing metadata, drafts and scheduled publishing. Homepage shows the latest 3 articles above the gallery once switched on.

Careers (Phase 9b): listing page and vacancy page with department, location, employment type, deadline and description. Applications are by email only: an "Apply by email" button opens a pre-filled email to the official careers address. No CV upload and no application form, so no personal documents are stored on the site. Admin can create, edit, publish and close vacancies.

### 9. Admin dashboard (CMS)

A separate layout under /admin, protected by Supabase Auth and role checks on the server.
| Area | What admins can do |
|---|---|
| Dashboard | Real counts only: published products, divisions, new enquiries, recent activity |
| Businesses | Create/edit divisions, image, description, display order, publish/unpublish |
| Products | Create/edit products, assign division, logo, screenshot, video, features, external link, status (Active, Under Development, Coming Soon, Discontinued), order, publish/unpublish |
| Homepage media | Fill every media slot in section 6; preview before saving |
| Media library | Upload, preview, alt text, organise, delete unused files; type and size validation |
| Enquiries | View, filter by category, mark New / Reviewed / Responded, archive |
| Settings | Company description, logo, favicon, contact details, social links, SEO defaults, footer text, privacy and terms text, show_news, show_careers |
| Users | Super Admin only: invite admins, assign roles, deactivate |


Roles
- Super Admin: everything, including users and security settings.
- Content Admin: businesses, products, media, homepage media, settings (except users).
- Enquiry Admin: enquiries only.
- Careers Admin: added in Phase 9b.

### 10. Tech stack and folders
| Technology | Purpose |
|---|---|
| Next.js (App Router) + TypeScript | Framework and type safety |
| Tailwind CSS | Styling with the brand tokens from section 2 |
| Framer Motion | Subtle animation only |
| Supabase (PostgreSQL, Auth, Storage) | Database, admin login, media files |
| Zod | Form and API validation |
| Vercel + GitHub | Hosting, deployment, version control |


Use current stable versions that work together; add no dependencies beyond these without explaining why.

No src folder. Structure:

kojobyte-technologies/├── app/│   ├── (website)/   page.tsx, about/, businesses/, products/, innovation/, contact/, privacy-policy/, terms/│   │                 (news/ and careers/ added in Phase 9)│   ├── admin/       login/, dashboard/, businesses/, products/, homepage-media/, media/, enquiries/, settings/, users/│   ├── api/│   ├── layout.tsx, globals.css, not-found.tsx, sitemap.ts, robots.ts├── components/      layout/, navigation/, home/, businesses/, products/, media/, sections/, forms/, admin/, ui/├── lib/             supabase/, auth/, seo/, validation/, utils/├── public/          images/, logos/, icons/├── types/├── supabase/        migrations/, seed.sql├── middleware.ts, next.config.ts, package.json, tsconfig.json├── .env.example, README.md, ROADMAP.md, CLAUDE.md

### 11. Database design

Supabase PostgreSQL. UUID primary keys, created_at / updated_at on every table, foreign keys, indexes on slugs and status, Row Level Security on every table. All changes through migrations in supabase/migrations; seed the 3 divisions and 6 products in seed.sql.
| Table | Key columns |
|---|---|
| profiles | id (= auth user id), full_name, email, role (super_admin, content_admin, enquiry_admin), is_active |
| business_divisions | name, slug, number, description, image_id → media, display_order, is_published |
| products | division_id, name, slug, short_description, full_description, logo_id, screenshot_id, video_id → media, external_url, status, display_order, is_published |
| product_features | product_id, title, description, is_planned, display_order |
| media | file_name, storage_path or external_url, kind (image, video), mime_type, size_bytes, alt_text, cover_image_id, uploaded_by |
| homepage_media | slot (unique, e.g. hero_video), media_id, updated_by |
| enquiries | full_name, email, phone, category, subject, message, status (new, reviewed, responded, archived), ip_hash |
| site_settings | key (unique), value (jsonb) |
| audit_log | actor_id, action, table_name, record_id, details (jsonb) |


Added in Phase 9: news (title, slug, excerpt, content, featured_image_id, category, author_id, status, published_at) and careers (title, slug, department, location, employment_type, description, requirements, deadline, status). There is no applications table and no CV storage.

RLS summary: visitors can read only published divisions, products, features, media in use and public settings, and can insert enquiries (through the server action only). Admins read and write according to role. Only Super Admin can change profiles.role.

### 12. Security, SEO and performance

Security
- Admin routes protected in middleware.ts and again in every server action (never trust the client).
- Supabase service-role key only on the server; never in client code or NEXT_PUBLIC_ variables.
- No public sign-up. The first Super Admin is created with a documented one-time server script; further admins are invited.
- Zod validation on all inputs; honeypot and rate limiting on the contact form; file type and size checks on upload.
- Audit log for create, update, delete, publish and role changes.
- Security headers (CSP, X-Frame-Options, Referrer-Policy) in next.config.ts.

SEO
- Per-page title, meta description and Open Graph image; canonical URLs on https://kojobyte.com.
- sitemap.xml and robots.txt generated from published content (hidden sections excluded); /admin disallowed.
- Structured data: Organization on every page, Product on product pages.
- www.kojobyte.com redirects to kojobyte.com; HTTPS everywhere.

Performance and accessibility targets
- Lighthouse 90+ for Performance, Accessibility, Best Practices and SEO on mobile.
- Images via next/image; videos load only on click; fonts via next/font.
- Keyboard navigation, visible focus states, alt text, 4.5:1 text contrast, works at 375 px.

### 13. Development phases

Work strictly in order. At the end of each phase, run lint, type-check and build, then report what was done and how each acceptance check was met, and wait for approval before the next phase.
- Project setup. Next.js + TypeScript + Tailwind, no src, Manrope/Inter via next/font, brand tokens in Tailwind config, folders from section 10, Git, README, .env.example.
- Done when: npm run build passes with zero TypeScript or lint errors; tokens and fonts visible on a test page.
- Design system. Container, section, eyebrow + heading, buttons (primary, outline, on-dark), cards (division, product, info), status badge, media slot (image and click-to-play video), header with dropdown and mobile slide-out menu, footer.
- Done when: a /dev/components page (removed before launch) shows every component with hover and focus states, at desktop and 375 px.
- Homepage (static data). All 10 sections from section 5 using typed seed data in lib/ and the media slots from section 6 (empty slots hidden).
- Done when: matches the design canvas on desktop and mobile; every link and button works; no broken images.
- Division, product and company pages. /businesses, three division pages, product template for all six slugs, /about, /innovation, /privacy-policy, /terms.
- Done when: every route in section 4 loads with its approved content; Nexus shows its status everywhere.
- Contact. /contact page and form with validation, honeypot, rate limit and success message (temporarily logging to the server).
- Done when: valid and invalid submissions behave correctly.
- Supabase backend. Migrations, RLS, Storage buckets (public-media), seed data; switch homepage, pages and contact form to the database.
- Done when: site reads from Supabase; an anonymous user cannot read unpublished rows or write anything except an enquiry.
- Admin dashboard. Login, dashboard, businesses, products, homepage media, media library, enquiries, settings, users, roles, audit log, first Super Admin script.
- Done when: an admin can change any product, image or video and see it on the live site without code; each role is limited correctly.
- SEO, testing and launch. Metadata, sitemap, robots, structured data, security headers, Lighthouse and accessibility checks, cross-browser check; deploy to Vercel, connect kojobyte.com DNS, SSL, www redirect, production Supabase, create Super Admin, test the contact form in production.
- Done when: kojobyte.com is live with no broken routes, Lighthouse 90+ on mobile, admin works in production.
- After launch: News (9a) and Careers (9b). Built as in section 8 behind their switches.
- Done when: switching each on shows it in the menu, footer, homepage and sitemap; switching off hides it again.

### 14. Rules for Claude Code

Save these lines as CLAUDE.md in the project root so Claude Code follows them in every session.

# KOJOBYTE Technologies website — standing rules- ROADMAP.md is the source of truth. Read it before each phase.- Work one phase at a time. Finish with lint, type-check and build, report results, then stop and wait for approval.- Never invent facts: no made-up statistics, clients, awards, people, testimonials, URLs, emails or social links. Missing content = hidden section or clearly marked admin placeholder.- Official product links: books.kojobyte.com, play.kojobyte.com, ride.kojobyte.com. All links live in the database, editable in admin.- KOJOBYTE Nexus is Under Development everywhere it appears. Never describe planned features as available.- News and Careers stay hidden until switched on. No CV upload, no application documents stored.- Brand: colours and fonts from ROADMAP.md section 2 only. Wine (#A10E4D) never on navy.- Never expose the Supabase service-role key to the client. Every admin action is checked on the server.- Ask before adding any dependency not listed in ROADMAP.md section 10.- Database changes only through new migration files; never edit an applied migration.- Commit at the end of each phase with a clear message.

First prompt to paste into Claude Code

Read ROADMAP.md and CLAUDE.md in full. Then:1. Check my environment (Node, npm, Git) and tell me anything missing.2. Summarise the project in 5 lines and list any questions or conflicts you see in the roadmap.3. Propose the exact steps for Phase 1 (Project setup).Do not write code until I approve the Phase 1 plan.

Still to supply before Phase 8 (launch): official email address, social media links, logo files, photos and videos for every media slot, School Management System link, privacy policy and terms text.
