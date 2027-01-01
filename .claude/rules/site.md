---
paths:
  - "src/**"
  - ".eleventy.js"
  - ".htmlvalidate.mjs"
---

# Site rules

## Pages

- Every page uses `layout: base.njk` and sets `title`, `description` and, unless it is `noindex`, `schema_type`. The layout builds the metadata from them. `breadcrumb` in the front matter feeds both the visible trail and the structured data.
- The layout already provides `<main>`, the menu and the footer. A page adds only its content, with exactly one `<h1>` and no skipped heading levels.
- Internal links start and end with a slash: `/blog/`. Never rename or remove a published address.
- The address of the site lives in `src/_data/site.json`, `src/robots.txt` and `src/llms.txt`, always with `www`: the certificate does not cover the address without it. The ids in `src/feed.njk` are the exception and never change.
- Markup used on several pages lives in `src/_includes/`.
- Structured data is one `@graph` per page, in `src/_includes/structured-data.njk`. It never claims anything that the page does not say in visible text.
- A page that is added or removed changes in `src/llms.txt` too.

## Styles

- Colours and fonts are variables in `:root` of `src/assets/style.css`. Use them instead of literal values.
- Look for an existing class before writing a new one. Do not add new inline styles.
- Keep the keyboard focus visible. Movement respects `prefers-reduced-motion`, and content is never hidden from people who ask for less of it.

## Accessibility

- Every control works with the keyboard and has a name. Every form field has a label.
- Images that say something have `alt`; decorative ones have an empty `alt` or `aria-hidden="true"`.

## Security and privacy

- The Content-Security-Policy is in the layout. Never loosen it to make something work. It blocks scripts written inside a page: they go in `src/assets/js/`.
- No third-party scripts, styles, fonts, images or embeds.
- Links that open a new tab have `rel="noopener"`.
