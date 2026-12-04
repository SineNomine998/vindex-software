# Vindex Software
Vindex Software official website — [vindexsoft.com](https://vindexsoft.com).

A fast static site (plain HTML/CSS/JS, no framework) served by Cloudflare Workers static assets.
It's bilingual: every page exists as real, crawlable HTML in **English** (`/…`) and **Dutch** (`/nl/…`).

## Editing content

**Edit files in `src/`, then run the build.** The HTML in the repo root, `/services`, `/privacy` and `/nl` is generated — don't edit it by hand.

```
src/
  pages/            English page sources (index, services/*, privacy, 404)
  partials/         shared blocks: head, header, footer, contact (project planner), …
  i18n/nl.mjs       Dutch translations (key → text) for every data-i18n key
  site.config.mjs   URLs (EN + NL), company facts and services used for SEO data
```

- Text is tagged with `data-i18n="some.key"`, and attributes with `data-i18n-attr="placeholder:some.key"`.
  Add the Dutch version of each key to `src/i18n/nl.mjs` — the build lists any key you forgot.
- Pull in a partial with `<!-- @include name -->`.
- Add a page: create it in `src/pages/` and add a line to `pages` in `src/site.config.mjs`.

```bash
npm install        # once
npm run build      # regenerate all pages + sitemap.xml
npm run dev        # build and serve on http://localhost:3000
```

## What the build adds automatically

- Canonical + `hreflang` tags (en / nl / x-default) and Open Graph/Twitter tags
- JSON-LD structured data: Organization, WebSite, WebPage, BreadcrumbList, Service, FAQPage
  (the FAQ data is read from the visible FAQ on each page, so it always matches)
- `sitemap.xml` with language alternates (lastmod only changes when a page changes)

## SEO / AI-search (GEO) files

- `robots.txt` – open to search engines and AI assistants (ChatGPT, Claude, Perplexity, Gemini …)
- `llms.txt` – plain-language company summary for AI assistants. **Update it when services or facts change.**
- `<key>.txt` + `scripts/indexnow.mjs` – notifies Bing (which powers ChatGPT search & Copilot) of changed pages; runs automatically after each Cloudflare deploy
- `_headers` – security & caching headers; `.assetsignore` – keeps `src/`, `scripts/` etc. from being served

## Contact form

The project planner posts to [FormSubmit](https://formsubmit.co) (`info@vindexsoft.com`), falls back to
the visitor's email app on failure, and still works without JavaScript. On success it emits a
`generate_lead` event to any installed analytics (Cloudflare Zaraz, GA4, Plausible or GTM `dataLayer`).

## Google Search Console & Bing Webmaster Tools

1. Deploy (merge to `main`) — the search engines only see what is live.
2. **Google Search Console** → add a **Domain** property `vindexsoft.com` → copy the TXT record → add it in
   Cloudflare DNS → Verify. (Or use the "HTML tag" method: paste the code in `verification.google`
   in `src/site.config.mjs`, `npm run build`, deploy.)
3. Search Console → **Sitemaps** → submit `sitemap.xml`. Then **URL inspection** → "Request indexing" for
   `/`, `/nl/` and the four service pages (EN + NL).
4. **Bing Webmaster Tools** → "Import from Google Search Console" (verifies and imports the sitemap in one go),
   or add the site and submit `https://vindexsoft.com/sitemap.xml`.
5. IndexNow runs automatically after every deploy (Cloudflare deploy command:
   `npx wrangler deploy && node scripts/indexnow.mjs`). It pings only the pages changed in the last commit,
   never fails the deploy, and needs no `npm install`. To ping every page once (e.g. right after launch):
   `node scripts/indexnow.mjs --all`.
