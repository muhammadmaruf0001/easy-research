# Free-tier limits and what happens at the limit

Check each provider's current pricing page before launch; limits change.

| Service | Free allowance (verify before launch) | At the limit |
|---|---|---|
| Cloudflare Workers | 100,000 requests per day; 10 ms CPU per request | Requests are refused until the daily reset; no charge |
| Cloudflare D1 | 10 databases; 500 MB per database; 5 GB per account; daily read and write limits | Queries fail until the daily reset; data is preserved |
| Cloudflare R2 (not yet used) | 10 GB-month storage; 1 million Class A and 10 million Class B operations per month; no egress charge | Operations fail until reset; no charge |
| Cloudflare Pages | Free build and bandwidth allowance (verify) | Builds queue; no charge |
| Google Apps Script (consumer Gmail) | MailApp about 100 recipients per day; quotas reset 24 hours after first request; spreadsheets and documents created per day | Notifications queue for retry; sync rows wait; no charge |
| Google Workspace (if ever used) | Higher limits, such as about 1,500 MailApp recipients per day | Same handling |
| Cloudflare Turnstile | Free plan (verify) | Not configured by default |

## Behaviour

- If a provider refuses requests, the enrollment is still saved if D1 is reachable. If D1 itself is over its limit, the site shows an error and nothing is partially written.
- Emails that cannot be sent are queued and retried from Logs and sync. The platform never claims delivery it cannot confirm.
- The platform never upgrades a plan or enables billing automatically.
