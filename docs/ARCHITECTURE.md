# Architecture

```
Browser ──► Cloudflare Pages (Astro 5, SSR via @astrojs/cloudflare)
              │  pages/*.astro          public site and admin screens
              │  pages/api/*.ts         JSON + form endpoints
              │  middleware.ts          security headers, admin session guard
              ▼
           Cloudflare D1 (SQLite)      source of truth for every record
              │
              └── waitUntil() ──► Google Apps Script web app (POST, shared secret in body)
                                    ├─ Google Sheets   (mirror, upserted by Enrollment ID)
                                    ├─ Google Drive    (private folders, summary Docs)
                                    └─ MailApp / Gmail (quota-aware notifications)
```

## Key decisions

- **D1 is the source of truth.** Google is a mirror. A failed sync never loses an enrollment; the row is marked `sync_status = failed` and can be retried from the dashboard.
- **Astro 5 + @astrojs/cloudflare 12.** The adapter builds a Pages-style `_worker.js`, so the site deploys to Cloudflare Pages with a D1 binding named `DB`.
- **No client framework.** Forms are plain HTML with small TypeScript modules. This keeps JavaScript minimal and works with the strict CSP.
- **Server-side validation everywhere.** Client checks are for speed only. `src/lib/validate.ts` is authoritative.
- **Payments are never automatic.** Only the `payments/[id]/decision` route can set `paid`, and it requires an explicit tick and a note.

## Module map

| Path | Responsibility |
|---|---|
| src/lib/validate.ts | Enrollment, contact, payment-claim validation |
| src/lib/phone.ts | E.164 normalization via libphonenumber-js, country list |
| src/lib/auth.ts | Admin login, lockout, sessions (hashed tokens), roles, CSRF check |
| src/lib/crypto.ts | PBKDF2-SHA256 (100k iterations), tokens, constant-time compare |
| src/lib/sync.ts | Enrollment and contact push to Apps Script with status tracking |
| src/lib/admin-action.ts | Wrapper for admin POSTs: CSRF, error handling, flash messages |
| src/lib/db.ts | D1 helpers, audit log, D1-backed rate limiter |
| src/middleware.ts | CSP and other security headers, admin route guard, role check |
| apps-script/Code.gs | Google-side integration |
| scripts/hash-password.mjs | Creates admin password hashes locally |
