---
paths:
  - "src/**"
  - ".eleventy.js"
  - ".htmlvalidate.mjs"
---

# Site rules

## Pages

- Every page uses `layout: base.njk` and sets `title`, `description` and, unless it is `noindex`, `schema_type`. The layout builds the metadata from them.
- The layout already provides `<main>`, the menu and the footer. A page adds only its content, with exactly one `<h1>` and no skipped heading levels.
- Internal links start and end with a slash: `/blog/`. Never rename or remove a published address.
- Structured data never claims anything that the page does not say in visible text.
- A page that is added or removed changes in `src/llms.txt` too.

## Styles

- Colours and fonts are variables in `:root` of `src/assets/style.css`. Use them instead of literal values.
- Look for an existing class before writing a new one. Do not add new inline styles.
- Keep the keyboard focus visible. Movement respects `prefers-reduced-motion`, and content is never hidden from people who ask for less of it.

## Accessibility

- Every control works with the keyboard and has a name. Every form field has a label.
- Images that say something have `alt`; decorative ones have an empty `alt` or `aria-hidden="true"`.

## Security and privacy

- The Content-Security-Policy is in the layout. Never loosen it to make something work.
- No third-party scripts, styles, fonts, images or embeds.
- Links that open a new tab have `rel="noopener"`.
