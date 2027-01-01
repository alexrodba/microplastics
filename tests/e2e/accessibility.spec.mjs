import AxeBuilder from '@axe-core/playwright';

import { expect, test } from './fixtures.mjs';

// Blocks that appear on scroll start transparent, and axe would judge them half-way through.
test.use({ reducedMotion: 'reduce' });

// The muted grey of the design is below the AA contrast ratio. It is a known design
// decision still pending, so this is the only rule left out.
const findViolations = async (page) => {
  const results = await new AxeBuilder({ page }).disableRules(['color-contrast']).analyze();
  return results.violations.map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target).join(', ')}`);
};

const PAGE_TYPES = [
  { name: 'the home page', path: '/' },
  { name: 'a main page', path: '/que-son-els-microplastics/' },
  { name: 'the blog index', path: '/blog/' },
  { name: 'an article', path: '/blog/microplastics-al-cervell-2024/' },
  { name: 'the references', path: '/referencies/' },
  { name: 'the 404 page', path: '/aquesta-pagina-no-hi-es/' },
];

for (const { name, path } of PAGE_TYPES) {
  test(`${name} has no accessibility violations`, async ({ page }) => {
    await page.goto(path);

    const violations = await findViolations(page);

    expect(violations).toEqual([]);
  });
}

test('a page with its second tab open has no accessibility violations', async ({ page }) => {
  await page.goto('/microplastics-en-el-cos-huma/');
  await page.getByRole('tab', { name: 'Disrupció hormonal' }).click();

  const violations = await findViolations(page);

  expect(violations).toEqual([]);
});

test('the privacy policy with its index open has no accessibility violations', async ({ page }) => {
  await page.goto('/politica-de-privacitat/');
  await page.getByText('Índex de continguts').click();

  const violations = await findViolations(page);

  expect(violations).toEqual([]);
});

test('with reduced motion the figures show at once, without animations', async ({ page }) => {
  await page.goto('/');

  const figures = page.locator('.stat');
  const runningAnimations = await figures.evaluateAll((stats) => stats.flatMap((stat) => stat.getAnimations()).length);

  await expect(figures).toHaveCount(4);
  for (const figure of await figures.all()) {
    await expect(figure).toHaveCSS('opacity', '1');
  }
  expect(runningAnimations).toBe(0);
});

test('the page declares Catalan as its language', async ({ page }) => {
  await page.goto('/');

  const html = page.locator('html');

  await expect(html).toHaveAttribute('lang', 'ca');
});
