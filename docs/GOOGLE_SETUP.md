# Google setup (founder's account, free services only)

Use the existing Gmail account. Do not assume a custom domain is available.

## 1. Create the workspace

1. Go to script.google.com while signed in to the founder's Google account. Create a new project named "Easy Research Sync".
2. Paste the contents of `apps-script/Code.gs` into `Code.gs`. Save.
3. Run `setupWorkspace` once from the editor and approve the permissions (Sheets, Drive, Docs, Gmail, Script properties).
4. Check the execution log: it prints the spreadsheet URL.

## 2. Script properties (do not paste the secret into code)

Project Settings → Script properties:

| Property | Value |
|---|---|
| `SYNC_SECRET` | The same value as the Cloudflare `SYNC_SECRET` secret |
| `ADMIN_EMAIL` | easyresearchofficial@gmail.com |
| `SHEET_ID` | Set automatically by `setupWorkspace` |

Run `healthCheck` to confirm the first two are present.

## 3. Deploy the web app

Deploy → New deployment → Web app. Execute as: Me. Who has access: Anyone. Copy the `/exec` URL and store it in Cloudflare as `APPS_SCRIPT_URL`.

"Anyone" is required because the Cloudflare Worker is not a Google account. Access is limited by the shared secret in every request. Anyone who learns the secret can write rows to the sheet, so rotate the secret if it is exposed (update both places).

## 4. Test

- Submit a test enrollment from the site. A new row should appear in All Enrollments and in the program sheet within a minute, and a Google Doc should appear in Easy Research → Generated Documents.
- Check that the applicant and admin emails arrived. Gmail may take a few minutes to show them.
- Submit a contact message and check the Contact Inquiries sheet.

## Quotas to know

Consumer Gmail accounts have a daily recipient limit for MailApp (about 100 recipients per day) and a daily limit on spreadsheets and documents created. When the mail limit is reached the platform keeps the notification and retries it from the dashboard. It does not claim delivery. See docs/FREE_TIER_LIMITS.md.
