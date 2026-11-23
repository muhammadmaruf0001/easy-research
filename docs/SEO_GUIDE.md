# SEO guide

## Implemented

- Unique `<title>` and meta description on every page; canonical URLs built from the site origin.
- `robots.txt` (disallows `/admin`, `/api/`, and the private status and success pages) and `sitemap.xml` (generated from published programs, team, and articles).
- Open Graph and Twitter card tags; social image at `/images/og-image.jpg`.
- JSON-LD: Organization (every page), FAQPage (homepage and FAQ), Course and BreadcrumbList (program pages), Person (team profiles), Article (blog posts). WebSite schema is not yet added.
- No review or rating markup, because no verified reviews are published yet.
- Admin pages send `noindex, nofollow`.

## Target keywords

Use them naturally in copy. Do not repeat them. Priority phrases come from the brief: research mentorship Bangladesh, research paper mentorship, research publication guidance, AI engineering internship Bangladesh, prompt engineering course Bangladesh, and Easy Research.

## Google Search Console (founder)

1. Add the property `https://easy-research.pages.dev` (URL-prefix method). Verify with the HTML tag method; add the tag to the `Base.astro` head.
2. Submit `https://easy-research.pages.dev/sitemap.xml`.
3. Request indexing for the homepage and each program page.
4. Check Coverage monthly and fix any "Not found" or "Duplicate" items.

## Not implemented

Blog and resource editors (so no article pipeline yet), hreflang (site is English only), and a Google Business Profile. Do not create a business listing with a fake address; the virtual office must be described as such.
