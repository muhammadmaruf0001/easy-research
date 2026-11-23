# Easy Research — Platform

Website, enrollment, manual payment verification, and admin dashboard for **Easy Research** (Barishal, Bangladesh).
Built to run entirely on free tiers: Cloudflare Pages + D1, and Google Apps Script under the founder's Google account.

- Public site: Home, About, Research Mentorship, Courses, Program pages (Regular, Premium, AI Engineering Internship, Prompt Engineering), Team and profiles, Resources, Blog, Contact, Enrollment, Enrollment Success, Payment Status, FAQ, Privacy, Terms, Refund Policy, Research Ethics, 404.
- Enrollment with server-side validation, E.164 phone normalization, duplicate protection, and a unique enrollment ID.
- Manual bKash / Nagad payment claims that stay **Pending verification** until an authorized admin verifies them.
- Admin dashboard at `/admin` with role-based access, CSRF protection, and an audit trail.
- Google Sheets, Drive, Docs, and Gmail notifications via `apps-script/Code.gs`.
- SEO: sitemap, robots.txt, canonical URLs, Open Graph, JSON-LD (Organization, WebSite, Course, Person, Article, BreadcrumbList, FAQPage).

**New to this project? Start with docs/START_HERE.md**, which covers opening the project, running it, publishing it, and the Google setup step by step.

## Quick start (local)

```bash
npm install
cp .env.example .dev.vars            # then fill in SYNC_SECRET (never commit .dev.vars)
npm run db:migrate:local             # create the local D1 database
npm run build
npm run preview                      # http://127.0.0.1:8788
npm test                             # unit tests
npm run typecheck                    # astro check
```

## Status

| Area | Status |
|---|---|
| Public pages (all 24 routes in the brief) | Built and route-tested |
| Enrollment, validation, duplicate protection | Built and tested end to end |
| Manual bKash/Nagad claims and verification | Built and tested end to end |
| Admin login, roles, CSRF, audit log | Built and tested |
| Admin two-step verification (TOTP, authenticator app) | Built and tested end to end. No recovery codes yet (see docs/SECURITY.md) |
| Admin: enrollments, payments, programs, team, settings, inquiries, CSV export, logs | Built and tested |
| Google Sheets/Drive/Docs/Gmail via Apps Script | Logic tested with stubs; **not yet run in a real Google account** |
| CV / manuscript uploads (R2) | **Not built** |
| Visual page editor, article editor, testimonial editor, resource editor | **Not built** (data tables and public display exist) |
| Google Forms embed, GA4 analytics | **Not built** (optional in the brief) |
| Playwright end-to-end tests, Lighthouse scores | **Not run** |
| Deployment to easy-research.pages.dev | **Not performed.** Needs the founder's Cloudflare and GitHub accounts; see docs/ZERO_COST_DEPLOYMENT.md |

## Documentation

| File | Purpose |
|---|---|
| docs/ARCHITECTURE.md | How the pieces fit |
| docs/DATABASE.md | Schema and migrations |
| docs/ZERO_COST_DEPLOYMENT.md | Step-by-step free deployment |
| docs/ADMIN_GUIDE.md | Using the dashboard |
| docs/SEO_GUIDE.md | Search setup and what is implemented |
| docs/GOOGLE_SETUP.md | Connecting the founder's Google account |
| docs/PAYMENT_GUIDE.md | Manual payment verification procedure |
| docs/SECURITY.md | Controls in place and open items |
| docs/TESTING.md | What was run and how to run it |
| docs/BACKUP_AND_RECOVERY.md | Exports and restore |
| docs/MAINTENANCE.md | Routine checks |
| docs/CUSTOMIZATION.md | Changing copy, design, programs |
| docs/FREE_TIER_LIMITS.md | Quotas and what happens at the limit |

## Secrets

Never commit `.dev.vars`, `.env`, `admin-bootstrap.sql`, or any Apps Script property values. Production secrets are set with `wrangler pages secret put` or the Pages dashboard.
