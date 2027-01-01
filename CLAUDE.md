# microplastics.cat

The live site https://www.microplastics.cat: a non-profit, evidence-based site in Catalan about microplastics and health. Eleventy 3, hand-written HTML pages, one Nunjucks layout, one stylesheet, self-hosted fonts. No backend and no framework. GitHub Pages serves the build.

## What must never break

- **Merging publishes.** Every push to `main` builds the site and puts it live at once. Work on a branch and open a pull request. Only the owner merges.
- **Every claim has a source.** This is health information. Never add, change or "correct" a figure, claim or reference from memory. Full rules: `.claude/rules/content.md`.
- **Drafts stay off the site until verified.** Nothing in `drafts/` is published while it has a `[VERIFICAR]` mark. The repository is public, so anyone can read them there.
- **Privacy as promised.** The privacy policy says the site uses no cookies, no analytics and no third-party scripts. Do not add any. The newsletter form is the only thing that sends data, and only to Acumbamail.
- **No test subscriptions.** Never submit the newsletter form to the real Acumbamail. Tests answer in its place.
- **Nobody's personal details.** Do not add names, emails or accounts beyond those already published on the site.

## Layout

- `src/<section>/index.html`: one folder per page, in Catalan. `src/index.html` is the home page.
- `src/blog/`: the blog index, kept by hand, and one folder per article.
- `src/_layouts/base.njk`: the layout of every page: metadata, security policy, menu and footer. `src/_includes/` holds the shared parts: structured data, breadcrumb, cards and newsletter form.
- `src/feed.njk` and `src/sitemap.njk`: generate `/feed.xml` and `/sitemap.xml`.
- `src/llms.txt`, `src/robots.txt` and `src/assets/`: published as they are.
- `drafts/`: articles waiting for verification. Not published.
- `scripts/check_site.py`: checks the links, anchors, structured data and XML of the built site. `scripts/serve-site.mjs`: serves the built site for the tests.
- `tests/e2e/`: Playwright tests of the built site.

Rules for the content, the site, the tests and the workflows live in `.claude/rules/` and load only for those paths.

## Entry points

- Install tools with `mise install`. Node is pinned in `.nvmrc`, Python in `.python-version` and lefthook in `mise.toml`; never install them another way.
- A new clone or worktree needs `mise trust` once. The hook that protects credential files needs `jq`: without it, Claude Code cannot read any file.
- First-time setup: `mise run setup`. Safe to rerun.
- Development site: `mise run dev`, on http://localhost:8080. Built site: `mise run build`, then `mise run preview`, on http://localhost:4173.
- Lint: `mise run lint`; with fixes: `mise run lint:fix`. ESLint also formats the JavaScript. There is no Prettier. html-validate checks the HTML.
- Fast checks of the built site: `mise run check`. Everything, with the browser tests: `mise run test`. What CI runs: `mise run ci`, before opening a pull request.
- In development, run things through `mise run <task>`.
- Commits and pushes go through lefthook: pre-commit lints the staged JavaScript and HTML, pre-push builds and checks the site. Never pass `--no-verify`.
- lefthook does not install its hooks where Git's `core.hooksPath` is set, and `mise run setup` prints a warning. Never use its `--force` or `--reset-hooks-path`: they overwrite or disconnect personal hooks.

## Code conventions

- Keep code simple and small. No abstraction until the code needs it; no refactor without a concrete reason.
- Use long, descriptive names. No single-letter names except `i` for a loop index and `e` for an error or event.
- When a change makes code unused, remove that code in the same pull request. Report unrelated dead code instead of removing it.
- Comments explain why, never what. No comments about the history of a work session. Delete code instead of commenting it out.
- No TODO comments. If something needs doing, it becomes an issue.
- Think before adding a dependency: it needs a clear reason, active maintenance, a small footprint and a compatible licence.
- No typos in names, comments, texts or documentation.

## Git

- Commit messages and pull request titles: `<type>: <subject>`, in English, 72 characters at most. `type` is one of `fix`, `feat`, `deploy`, `chore`, `docs`, `test`.
- Branch names: `<type>-short-description`.
- Never force-push a shared branch.
- No AI attribution: no co-author trailer, no "generated with" footer.
