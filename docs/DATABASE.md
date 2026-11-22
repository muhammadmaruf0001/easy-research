# Database (Cloudflare D1)

Migrations live in `migrations/` and are applied in order:

1. `0001_init.sql`: admins, sessions, programs, team, enrollments, payments, payment events, inquiries, settings, audit log, integration log, email queue, rate limits.
2. `0002_seed.sql`: the four programs and three team members from the brief, the contact details, and empty payment numbers. Biographies are placeholders by design.
3. `0003_content.sql`: articles, resources, testimonials.

## Important constraints

- `enrollments.enrollment_ref` is unique. `enrollments.idempotency_key` is unique, which blocks double submits.
- `payments` has `UNIQUE(method, transaction_id)`, which blocks reuse of one transaction ID.
- `testimonials` is public only when `consent = 1 AND verified = 1 AND is_published = 1`.
- Enrollment rows reference programs with `ON DELETE` defaults; programs are never hard-deleted from the UI (use `is_published`).

## Commands

```bash
npm run db:migrate:local      # local development database
npm run db:migrate:remote     # production (run after the database is created)
npx wrangler d1 export easy-research-db --remote --output backup-$(date +%F).sql
```

## Free-plan caveat

Cloudflare's free D1 plan caps database size at 500 MB and applies daily read and write limits. Exceeding a limit causes D1 queries to fail until the limit resets. The site then shows errors rather than losing data; see docs/FREE_TIER_LIMITS.md.
