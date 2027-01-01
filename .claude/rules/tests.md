---
paths:
  - "tests/**"
  - "playwright.config.mjs"
  - "scripts/check_site.py"
---

# Test rules

Tests are documentation. Prefer readable over clever.

- Playwright visits the built site in `_site/`, on a desktop and a mobile screen. Run `mise run test`, which builds first. If its port is taken, set `TEST_PORT`.
- `scripts/check_site.py` covers every page at once: links, anchors, structured data syntax, one `<main>` and valid XML. It uses the Python standard library only.
- Import `test` and `expect` from `tests/e2e/fixtures.mjs`. They fail a test that contacts another site.
- No test reaches the internet, and above all not Acumbamail. Answer in its place with `page.route`.
- Write each test as three blocks separated by a blank line: Arrange, Act, Assert.
- Describe the behaviour in the present tense. Never start a description with "should".
- Compare against hardcoded expected values. No random values and nothing that depends on today's date.
- No shared state: each test passes alone and in any order.
- Repetition is allowed. Extract a helper only when it clearly improves readability.
- Fix a flaky test at once or delete it. Never skip or retry it.
- New behaviour comes with a test, and a bug fix comes with a test that fails without the fix.
