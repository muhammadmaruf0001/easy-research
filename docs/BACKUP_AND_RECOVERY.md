# Backup and recovery

## Data locations

- D1 database: all enrollments, payments, inquiries, settings, and audit logs.
- Google Sheet and Drive: a mirror of enrollments and inquiries, plus generated summary documents.
- Code: the GitHub repository.

## Routine backup (monthly, and before any migration)

```bash
npx wrangler d1 export easy-research-db --remote --output backups/easy-research-$(date +%F).sql
```

Also download the Enrollments CSV from the dashboard. Store backups in the founder's own private location. Do not commit them to GitHub, and do not email them.

Google Sheets keeps its own version history (File → Version history). Drive has the trash for 30 days.

## Restore

```bash
npx wrangler d1 execute easy-research-db --remote --file=backups/<file>.sql
```

Restore into a new, empty database first and check the counts before pointing the site at it. D1 Time Travel is available for point-in-time recovery on the free plan, with a shorter window than paid plans.

## Limits

Free plans do not promise unlimited backups. The Google Sheet mirror is not a complete backup, because sync can lag or fail. Export regularly.
