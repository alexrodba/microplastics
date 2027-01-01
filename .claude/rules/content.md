---
paths:
  - "src/**/*.html"
  - "src/llms.txt"
  - "drafts/**"
---

# Content rules

Readers use this site to make decisions about their health. Trust is all it has.

## Language

- Everything a visitor can read is in Catalan, including labels for screen readers, error messages and metadata.
- Plain, precise language for the general public. Explain a technical term the first time it appears.

## Sources

- Every figure, study, law or health claim has a source that says exactly that. Peer-reviewed research and official bodies first, with the DOI when there is one.
- Say what a study found and how far it goes: what was measured, in whom, and whether it shows a cause or only an association. Never turn an association into a cause.
- The same study has the same figures, year and journal on every page, in `src/referencies/index.html` and in the structured data.
- When a published claim looks wrong or outdated, report it with the source and a suggested text. Do not change it unless the owner asks.
- No medical advice and no product recommendation for money. An affiliate link would have to say that it is one.

## `[VERIFICAR]` marks

- In a draft, `[VERIFICAR]` marks a figure, DOI, date or statement that nobody has confirmed yet.
- Remove a mark only after opening the source and checking that it says what the text says. If it does not, fix the text or cut it. Never remove a mark to get an article out.

## Publishing a draft

Only when the owner asks.

1. Resolve every `[VERIFICAR]` mark and check every source of the draft.
2. Create `src/blog/<slug>/index.html` with the structure of an existing article. Its front matter needs `breadcrumb`, `date`, `date_published` (`"YYYY-MM-DD"`), `tags: post` and `schema_type: "Article"`: they put it in the feed, the sitemap and the structured data.
3. Add the article to `src/blog/index.html` and to `src/llms.txt`.
4. Add any newly cited study to `src/referencies/index.html`.
5. Run `mise run test`.

When a published article changes in substance, set `date_modified` in its front matter.

## Legal pages

- `src/politica-de-privacitat/` and `src/transparencia/` are commitments to readers. Only the owner changes them. If the code stops matching what they say, the code is wrong until the owner decides otherwise.
