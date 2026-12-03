# Easy Research website guide

## Stack
- Astro 5 (server output) on Cloudflare Pages, with a D1 (SQLite) database.
- React 19 components (`src/components/react/`) and Tailwind CSS utilities (`src/styles/tailwind.css`).
- Tailwind is loaded in a lower-priority layer with no reset, so the site's own styles in `src/styles/global.css` always win.
- Google Apps Script sends verification emails.

## Design tokens
Colours and fonts are CSS variables in `src/styles/global.css` (`--navy`, `--teal`, `--gold`, `--paper`, `--line`, and so on). Change a colour there, and the whole site follows.

## Illustrations and images
- The home page hero uses an original vector illustration written in code. It needs no licence.
- Photos should be uploaded through the admin Media library, which stores them in the database and serves them from `/media/<id>`. Use only photos you own or have licensed. Do not use search-engine images without a licence.

## Editing website text (no code needed)
Admin > Website text lets you change: the home hero, the research mentorship intro, the about intro, the footer tagline, the three stage titles and descriptions on the home page, and the "Who this is for" list (one item per line).
Other sections (program cards, team, FAQ, policies) are still set in code or in their own admin pages.

## Programs and prices
Programs live in the `programs` table. To add or change one:
1. Admin > Programs: edit fee, duration, schedule, summary, inclusions.
2. For a new program, add a migration in `migrations/` (copy `0011_thesis_mentorship.sql` as the pattern).

The current thesis program is `thesis-mentorship`, at BDT 8,900 per project.

## Database changes
- Local: `npm run db:migrate:local`
- Live (run in a terminal after `npx wrangler login`): `npm run db:migrate:remote`
Migrations run once, in order. Never edit a migration that has already run on the live site. Add a new one.

## Local preview
1. `npm install`
2. `npm run build`
3. `npm run db:migrate:local`
4. `npm run dev:pages`, then open http://localhost:8788

## Tests and checks
- `npm test` runs the unit tests.
- `npx astro check` runs the type check.

## Deploying
Push to `main` on GitHub. Cloudflare Pages builds and deploys automatically. Check the deployment in Cloudflare > Workers & Pages > easy-research > Deployments.

## Where things are
- `src/pages/index.astro`: home page.
- `src/components/react/HomeSections.tsx`: hero, thesis feature, stages and closing section.
- `src/components/react/ResearchAreas.tsx`: research-areas list.
- `src/components/Footer.astro`, `src/components/Header.astro`: site-wide navigation and footer.
- `src/lib/content.ts`: the list of editable website text, and its default wording.

## Free photos
Use only images whose licence allows commercial use. Check the licence on each image page before downloading.
- Unsplash (unsplash.com): free to use; attribution is appreciated but not required.
- Pexels (pexels.com): free to use; attribution is appreciated but not required.
- Wikimedia Commons (commons.wikimedia.org): check each file's licence. Many need attribution.
Keep a note of the photographer and source for each image you use.

To add a photo to the home page hero, save it as `public/images/photos/hero-research.jpg` and ask for the hero to be switched to it. Until then, the illustration is shown.
