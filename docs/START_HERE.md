# Start here: open, run, publish

Work through these in order. Each step says what you should see before moving on.

## 1. Install the tools (once)

1. **Node.js 22 LTS** from nodejs.org. Check with `node -v` (should print v22).
2. **VS Code** (optional) from code.visualstudio.com.
3. **Claude Code** (optional, terminal): install from docs.claude.com, then run `claude` inside the project folder.

## 2. Open the project

1. Unzip `easy-research-platform.zip` to a folder you can find, such as Documents.
2. **VS Code:** File → Open Folder → choose `easy-research`. Open the terminal with Terminal → New Terminal.
3. **Claude Code:** open a terminal, `cd` into `easy-research`, then run `claude`.

## 3. Install and create local settings

```bash
npm install --legacy-peer-deps
cp .env.example .dev.vars
```

Open `.dev.vars` and fill in two values:

```bash
openssl rand -base64 32    # paste the output as MFA_ENC_KEY
openssl rand -hex 24       # paste the output as SYNC_SECRET
```

Windows users without openssl: use any password generator for 32+ random characters. Never commit `.dev.vars`.

## 4. Create the local database and check the build

```bash
npm run db:migrate:local
npm run typecheck          # expect 0 errors
npm test                   # expect 27 passed
npm run build              # expect "Complete!"
```

## 5. See it running on your computer

```bash
npm run preview
```

Open **http://127.0.0.1:8788** in your browser. Stop with Ctrl+C. Each time you change code, run `npm run build` and then `npm run preview` again.

## 6. Create your admin account (local)

```bash
npm run admin:hash -- your@email.com "Your Name" super_admin
```

Type a password of at least 14 characters when asked (nothing shows on screen). This writes `admin-bootstrap.sql`. Apply it to the local database, then delete the file:

```bash
npx wrangler d1 execute easy-research-db --local --file=admin-bootstrap.sql
rm admin-bootstrap.sql
```

Go to http://127.0.0.1:8788/admin/login and sign in. You will be sent to **Security**. Add the setup key to an authenticator app (Google Authenticator, Microsoft Authenticator or Aegis), enter the 6-digit code, and confirm. From then on each sign-in asks for a code.

## 7. Put it live on the internet (free)

The site runs on Cloudflare Pages with a Cloudflare D1 database. No card is required on the free plan. Do not enable billing.

1. **Accounts:** create free accounts at cloudflare.com and github.com.
2. **Code on GitHub:** create a private repository named `easy-research`, and upload the project folder (GitHub Desktop, or `git init`, `git add .`, `git commit -m "start"`, then push).
3. **Database:** `npx wrangler login`, then `npx wrangler d1 create easy-research-db`. Copy the `database_id` it prints into `wrangler.jsonc`, replacing `REPLACE_WITH_D1_DATABASE_ID`. Then run `npm run db:migrate:remote`.
4. **Pages project:** Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git → choose the repository. Build command `npm run build`, output folder `dist`, environment variable `NODE_VERSION` = `22`.
5. **Bindings:** project Settings → Bindings → add a D1 database named `DB` pointing at `easy-research-db`.
6. **Secrets:** Settings → Variables and secrets → add `SYNC_SECRET` and `MFA_ENC_KEY` as encrypted secrets, using the same values as in `.dev.vars`. Add `APPS_SCRIPT_URL` after step 8.
7. **Admin on the live site:** `npm run admin:hash -- ...` as in step 6, then apply with `--remote` instead of `--local`.
8. **Google:** follow docs/GOOGLE_SETUP.md, then paste the Apps Script `/exec` address into `APPS_SCRIPT_URL`.

Your live address will look like `https://easy-research.pages.dev`, or another name if that one is taken. Cloudflare menu labels change from time to time; if a label is missing, search the Cloudflare docs for "Pages", "D1" or "secrets".

## 8. Google (sheets, Drive and email)

Full steps are in docs/GOOGLE_SETUP.md. In short:

1. Open script.google.com with the founder's Google account and create a project.
2. Paste the contents of `apps-script/Code.gs`.
3. Run `setupWorkspace` once and approve the permissions.
4. Project Settings → Script properties: add `SYNC_SECRET` (same value as Cloudflare) and `ADMIN_EMAIL`.
5. Deploy → New deployment → Web app. Execute as: Me. Who has access: Anyone. Copy the `/exec` address.
6. Submit a test enrollment on the live site and check that a row appears in the spreadsheet.

Gmail allows a limited number of automated emails per day. When the limit is reached, notifications wait in the admin Logs page and retry later.

## 9. Before you accept real applicants

- Replace the placeholder bios and add Maruf's LinkedIn link.
- Have the policy pages (refund, governing law, data retention) reviewed.
- Set the bKash and Nagad numbers in Settings only when you are ready to take payments.
- Run a backup (docs/BACKUP_AND_RECOVERY.md) before any change to the database.
- Keep a copy of `MFA_ENC_KEY` in a password manager. Losing it locks every admin out.

## Troubleshooting

| Symptom | Fix |
|---|---|
| `npm install` fails with peer errors | Use `npm install --legacy-peer-deps` |
| Admin page says MFA is not configured | `MFA_ENC_KEY` is missing from `.dev.vars` (local) or Cloudflare secrets (live) |
| Enrollment saves but no sheet row | `APPS_SCRIPT_URL` or `SYNC_SECRET` does not match the Apps Script settings; check Admin → Logs and sync |
| Page shows an error after a change | Run `npm run build` again, then restart `npm run preview` |
