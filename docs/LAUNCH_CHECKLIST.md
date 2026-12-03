# Launch and maintenance checklist

Work through these in order. Each step says where to click or what to type.

## A. Check the latest version is live
1. Open https://dash.cloudflare.com and go to Workers & Pages > easy-research > Deployments.
2. The top deployment should show commit `bf51961` (or newer) with a green tick.
3. Open https://easy-research.pages.dev and press Ctrl+Shift+R to reload. The old stats cards and lens photo should be gone.

## B. Apply database changes to the live site
1. Open a terminal in your project folder.
2. Run `npx wrangler login` if you have not logged in recently. Sign in yourself in the browser.
3. Run `npm run db:migrate:remote`.
4. Confirm the output lists `0011_thesis_mentorship.sql` and `0012_thesis_details.sql` as applied. Running it again is safe; applied migrations are skipped.
5. Open https://easy-research.pages.dev/programs/thesis-mentorship and check the fee (BDT 8,900) and the thesis writing mentorship line.

## C. Test the admin panel (you sign in yourself)
1. Go to https://easy-research.pages.dev/admin/login and sign in with your email, password and authenticator code.
2. Open **Website text**, change one line, save, and check it on the home page. Then change it back.
3. Open **Certificates**: create a test certificate, download its PDF, check the logo, then delete the test certificate.
4. Open **Programs** and confirm the thesis programme is listed and published.
5. Sign out.

## D. Test the public forms
1. Submit the contact form on https://easy-research.pages.dev/contact with a test message.
2. Check that the message arrives at easyresearchofficial@gmail.com. If it does not, tell me what the page showed.
3. Open https://easy-research.pages.dev/verify/ and enter a real certificate code to check the verification page works.

## E. Check the content for accuracy (your review is essential)
1. Read the research history article: https://easy-research.pages.dev/blog/research-history. Check the dates and references against the original sources before sharing it widely.
2. Check every team member's name, position and photo on https://easy-research.pages.dev/team.
3. Check the fees on each programme page against what you actually charge.
4. Confirm the phone numbers and the email in the footer are the ones you want public.

## F. Photos and licences
1. For each photo in `public/images/photos/`, keep a note of where it came from and its licence.
2. Confirm each one is free for commercial use. If you are unsure about any photo, tell me and I will remove it.

## G. Decide on the domain (optional)
- Keep **easy-research.pages.dev**: free, works now, no action needed.
- Or buy a domain such as `.org`, `.com` or `.me`. Then in Cloudflare, go to Workers & Pages > easy-research > Custom domains, add the domain, and follow the DNS steps it shows. Tell me the name and I will give you exact steps.

## H. Make the site findable
1. Open https://search.google.com/search-console and add the property `https://easy-research.pages.dev`. Verify it with the method Google offers.
2. Submit the sitemap: `https://easy-research.pages.dev/sitemap.xml`.
3. Check that https://easy-research.pages.dev/robots.txt is reachable.

## I. Back up regularly
1. Once a month, export the database from your project folder: `npx wrangler d1 export easy-research-db --remote --output backup-YYYY-MM.sql`.
2. Store the file somewhere safe, outside the project folder.

## J. Ongoing publishing
- New articles: add them through the blog admin (plain text), or ask for a new designed article page.
- New programmes: add a migration in `migrations/` and run `npm run db:migrate:remote`.
- Changes: push to `main` on GitHub; Cloudflare deploys automatically.
