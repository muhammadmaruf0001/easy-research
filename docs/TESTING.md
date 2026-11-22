# Testing

## Automated

```bash
npm test          # Vitest: validation, phone normalization, password hashing, tokens, HTML helpers (27 tests, including RFC 4226 HOTP vectors)
npm run typecheck # astro check: TypeScript across .astro and .ts files (0 errors, 0 warnings)
npm run build     # production build
```

## Manual end-to-end (run against `npm run preview`)

These were run against a local D1 database during development:

- Enrollment: valid submission; same idempotency key returns the same ID; same email and program returns the existing ID; invalid input returns field errors; honeypot submission stores nothing.
- Contact: valid message stored; invalid input rejected.
- Admin two-step verification (local, end to end): enrolment with a live code; forced MFA step on sign-in; dashboard and API blocked while pending; wrong code refused; correct next-step code signs in; a used code is refused on replay; lockout after 5 wrong codes; disable requires password and code; audit entries written for each step.
- Admin: wrong password refused; correct password signs in; state change without CSRF refused; settings saved with CSRF; unauthenticated access redirected or refused with 401.
- Payments: duplicate transaction ID refused; claim with wrong email refused; verify without the statement tick refused; verify with tick and note marks paid; re-verify refused.
- Google sync (mock endpoint): secret sent in body; row marked synced; queued email marked for retry; admin retry succeeded once quota returned.
- Apps Script logic (Node with service stubs): wrong secret refused; repeat sync does not duplicate rows; notification emails not resent; quota exhaustion queues the email; contact rows appended.
- Browser (Chrome headless, 1280px and 390px): homepage, program page, enrollment, team profile, contact, admin login, admin enrollment detail. No console errors after CSP fix.

## Not yet run

Playwright end-to-end suite, axe accessibility checks, Lighthouse, load tests, and the full 320–1920px responsive matrix. These are the next items on the list before launch.
