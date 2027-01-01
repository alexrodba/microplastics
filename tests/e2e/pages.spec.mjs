import { expect, test } from './fixtures.mjs';
import { PUBLISHED_PAGES } from './published-pages.mjs';

for (const { path, heading } of PUBLISHED_PAGES) {
  test(`${path} opens with its heading and no browser error`, async ({ page }) => {
    const browserErrors = [];
    page.on('pageerror', (e) => browserErrors.push(e.message));
    page.on('console', (message) => {
      if (message.type() === 'error') browserErrors.push(message.text());
    });

    const response = await page.goto(path);

    expect(response.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
    expect(browserErrors).toEqual([]);
  });
}

test('an unknown address shows the 404 page with a link home', async ({ page }) => {
  const response = await page.goto('/aquesta-pagina-no-hi-es/');

  const title = page.getByRole('heading', { level: 1 });
  const linkHome = page.getByRole('link', { name: 'Torna a l\'inici →' });

  expect(response.status()).toBe(404);
  await expect(title).toHaveText('Aquesta pàgina no existeix');
  await expect(linkHome).toHaveAttribute('href', '/');
});
