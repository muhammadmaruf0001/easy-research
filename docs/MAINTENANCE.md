# Maintenance

## Weekly

- Admin → Logs and sync: confirm "Enrollments not yet synced" is 0, or retry.
- Payments: clear the awaiting-verification queue.
- Inquiries: reply and close.

## Monthly

- Export a D1 backup and an enrollments CSV (docs/BACKUP_AND_RECOVERY.md).
- Free infrastructure page: check the manual checklist against the Cloudflare and Google dashboards.
- Confirm no billing is enabled anywhere.
- Review the audit log for unexpected admin logins.

## Dependencies

```bash
npm outdated
npm audit
```

Upgrade Astro and the Cloudflare adapter together, and run `npm test`, `npm run typecheck`, and `npm run build` before deploying.

## Rotating secrets

1. Generate a new `SYNC_SECRET` (32+ random characters).
2. Update the Apps Script property and the Cloudflare secret.
3. Redeploy if prompted. Run one test enrollment.
