# Customization

## Changing content without code

Programs (name, price, schedule, duration, summary, inclusions), team positions and biographies, contact details, and payment numbers are editable in the dashboard.

## Changing content with code

| What | Where |
|---|---|
| Homepage copy and sections | src/pages/index.astro |
| Navigation links | src/components/Header.astro |
| Footer | src/components/Footer.astro |
| Colours, spacing, type | src/styles/global.css (`:root` tokens) |
| Policy text | src/pages/privacy.astro, terms.astro, refund-policy.astro, research-ethics.astro |
| FAQ | src/pages/faq.astro and the list on the homepage |

Policy pages are drafts written for the founder to review. Have them checked against Bangladesh law before publishing, in particular the refund timing, the governing-law clause, and data-retention periods.

## Team photos

Originals were supplied as uploads and are not modified. Processed versions live in `public/images/`:

- `<name>-team-portrait.jpg` (800 px), `<name>-profile-card.jpg` (400 px), `<name>-thumb.jpg` (160 px).

To replace a photo, put a new square image with the same filename pattern in `public/images/`, then rebuild. Do not generate or retouch faces with AI tools.

The Maruf and Hajera portraits are 400 px sources, so the 800 px version is an upscale and will look softer than a native-resolution photo. A larger original will improve it.

## Logo

`logo-official.png` is the trimmed official logo. `logo-transparent.png` is a transparent version created by removing near-white pixels; check it on any new background. Favicons and the social image are generated from the same artwork.
