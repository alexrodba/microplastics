import { expect, test } from './fixtures.mjs';
import { PUBLISHED_PAGES } from './published-pages.mjs';

for (const { path } of PUBLISHED_PAGES) {
  test(`${path} loads every script from a file of the site`, async ({ page, baseURL }) => {
    await page.goto(path);

    const scripts = page.locator('script:not([type="application/ld+json"])');
    const sources = await scripts.evaluateAll((elements) => elements.map((element) => element.src));

    expect(sources).not.toContain('');
    expect(sources.filter((source) => new URL(source).origin !== baseURL)).toEqual([]);
  });
}

test('the security policy blocks an inline script', async ({ page }) => {
  await page.goto('/');

  const violatedDirective = await page.evaluate(() => new Promise((resolve) => {
    document.addEventListener('securitypolicyviolation', (e) => resolve(e.violatedDirective));
    const inlineScript = document.createElement('script');
    inlineScript.textContent = 'window.inlineScriptRan = true;';
    document.body.append(inlineScript);
  }));
  const inlineScriptRan = await page.evaluate(() => window.inlineScriptRan);

  expect(violatedDirective).toBe('script-src-elem');
  expect(inlineScriptRan).toBeUndefined();
});

test('visiting every page sets no cookie and stores nothing in the browser', async ({ page, context }) => {
  for (const { path } of PUBLISHED_PAGES) {
    await page.goto(path);
  }

  const cookies = await context.cookies();
  const storedKeys = await page.evaluate(() => Object.keys(localStorage));

  expect(cookies).toEqual([]);
  expect(storedKeys).toEqual([]);
});
