# Security

## In place

- Passwords: PBKDF2-SHA256, 100,000 iterations, random 16-byte salt. Workers caps PBKDF2 at that count.
- Sessions: 32-byte random token in an `HttpOnly; Secure; SameSite=Strict` cookie. Only the SHA-256 of the token is stored.
- Two-step verification: every admin must enrol an authenticator app (TOTP, RFC 6238). Until then the dashboard is locked and only the Security page is open. Codes are single-use (a used time step is refused), accepted within one 30-second step either side, and 5 wrong codes lock the account for 15 minutes. The TOTP secret is encrypted at rest with AES-GCM using the `MFA_ENC_KEY` secret. A password success alone gives no access.
- Lockout: 5 failed sign-ins lock the account for 15 minutes. Login errors do not reveal whether an email exists.
- CSRF: every admin state change requires a token tied to the server-side session. Astro's origin check also runs on form posts.
- Roles: route-level checks in middleware and per-action checks in handlers.
- Headers: Content-Security-Policy (script-src self plus Turnstile), HSTS, nosniff, Referrer-Policy, frame-ancestors none, and a restrictive Permissions-Policy. Admin pages are `no-store`.
- Input validation on every endpoint, with length caps. Redirect targets are restricted to same-site paths.
- No payment card data is accepted or stored. No card security codes.
- Enrollment spam: honeypot field, per-IP rate limits, and an idempotency key on each form render. Turnstile runs when `TURNSTILE_SECRET_KEY` is set.
- Payment integrity: claims are always "awaiting verification"; verification requires an explicit statement check and a note; every decision is audited.
- Private data: admin-only; CSV export is audited and guards against spreadsheet formula injection; analytics receives no personal data (none is installed).
- Secrets: the Apps Script secret lives in Script Properties and Cloudflare secrets. It is never in client code.

## Open items (must address before handling real applicant data at scale)

1. **No recovery codes.** If an admin loses their phone, the site owner must reset the account directly in the database (`UPDATE admin_users SET mfa_enabled = 0, mfa_secret_enc = NULL WHERE email = '...'`) and the admin enrols again. Recovery codes or a second factor should be added before more than one admin relies on this.
2. **`MFA_ENC_KEY` is a single point of failure.** Losing it locks every admin out (the secrets cannot be decrypted). Store a copy in the founder's password manager. Changing it has the same effect as losing it.
3. Apps Script web app access is "Anyone with the link" by necessity. Rotate `SYNC_SECRET` if it is ever exposed.
4. Rate limiting is D1-backed and fixed-window. It is adequate for this traffic but is not a substitute for Cloudflare WAF rules, which are available on the free plan and should be enabled.
5. No penetration test or independent security review has been performed.
6. Audit log entries are written to D1 and can be exported, but they are not sent to an external immutable store.
