# Zero-cost deployment (step by step)

Nothing in these steps requires a card or a paid plan. Before each step, confirm the service is still on its free plan. Do not enable billing, Workers Paid, or any pay-as-you-go option.

## 1. Repository (GitHub Free, founder's account)

```bash
git init && git add . && git commit -m "Initial Easy Research platform"
gh repo create <owner>/easy-research --private --source . --push
```

## 2. Cloudflare account and database

```bash
npx wrangler login
npx wrangler d1 create easy-research-db
```

Copy the `database_id` it prints into `wrangler.jsonc`, replacing `REPLACE_WITH_D1_DATABASE_ID`.

```bash
npm run db:migrate:remote
```

## 3. Pages project

1. Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git → select the repository.
2. Build command: `npm run build`. Build output directory: `dist`. Node version: 22 (environment variable `NODE_VERSION=22`).
3. Settings → Bindings → add D1 database, variable name `DB`, database `easy-research-db`.
4. Settings → Variables and secrets → add `SYNC_SECRET` (Secret, 32+ random characters), `MFA_ENC_KEY` (Secret; generate with `openssl rand -base64 32`; save a copy in your password manager) and `APPS_SCRIPT_URL` (Secret, after step 4 below).
5. Project name `easyresearch` gives `easy-research.pages.dev`, if the name is free. If not, choose another and tell me; the sitemap and canonical URLs use `PUBLIC_SITE_URL` in `wrangler.jsonc` and `astro.config.mjs`.

## 4. Google (see docs/GOOGLE_SETUP.md)

Deploy the Apps Script web app and copy its `/exec` URL into `APPS_SCRIPT_URL`.

## 5. Create the first admin

```bash
npm run admin:hash -- muhammadmaruf0001@gmail.com "Md Mahmudul Islam Maruf" super_admin
npx wrangler d1 execute easy-research-db --remote --file=admin-bootstrap.sql
rm admin-bootstrap.sql
```

The password is typed at the terminal, is at least 14 characters, and is never stored in the repository. On the first sign-in you will be asked to set up two-step verification with an authenticator app. `MFA_ENC_KEY` must already be set, or the Security page cannot finish setup.

## 6. Verify

Open `/admin/login`, sign in, go to Settings, and enter the bKash and Nagad numbers only when you are ready to accept payments. Submit one test enrollment with a test name and email, check that it appears in Enrollments, then delete it from D1 or mark it withdrawn.

## What is not in place yet

- Custom domain: not purchased, by instruction. Search engines index `*.pages.dev` addresses without issue.
