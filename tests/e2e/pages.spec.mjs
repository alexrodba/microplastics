import { expect, test } from './fixtures.mjs';

const PAGES = [
  { path: '/', heading: 'Els microplàstics ja formen part de nosaltres' },
  { path: '/que-son-els-microplastics/', heading: 'Què són els microplàstics?' },
  { path: '/blog/', heading: 'Blog: novetats i articles' },
  { path: '/politica-de-privacitat/', heading: 'Política de Privacitat' },
];

for (const { path, heading } of PAGES) {
  test(`${path} opens with its heading`, async ({ page }) => {
    const response = await page.goto(path);

    const title = page.getByRole('heading', { level: 1 });

    expect(response.status()).toBe(200);
    await expect(title).toHaveText(heading);
  });
}

test('an unknown address shows the 404 page', async ({ page }) => {
  const response = await page.goto('/aquesta-pagina-no-hi-es/');

  const title = page.getByRole('heading', { level: 1 });

  expect(response.status()).toBe(404);
  await expect(title).toHaveText('Aquesta pàgina no existeix');
});
