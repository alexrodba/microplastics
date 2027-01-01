import { expect, test } from './fixtures.mjs';
import { PUBLISHED_PAGES } from './published-pages.mjs';

const SITE = 'https://www.microplastics.cat';

// The privacy policy and the 404 page are noindex, so they stay out of the sitemap.
const INDEXABLE_ADDRESSES = [
  'https://www.microplastics.cat/',
  'https://www.microplastics.cat/blog/',
  'https://www.microplastics.cat/blog/ia-per-detectar-microplastics/',
  'https://www.microplastics.cat/blog/impacte-microplastics-salut-humana/',
  'https://www.microplastics.cat/blog/microplastics-al-cervell-2024/',
  'https://www.microplastics.cat/blog/microplastics-i-trombosi-cerebral/',
  'https://www.microplastics.cat/blog/microplastics-risc-cardiovascular/',
  'https://www.microplastics.cat/blog/on-comprar-sense-plastics-barcelona/',
  'https://www.microplastics.cat/com-reduir-els-microplastics/',
  'https://www.microplastics.cat/fonts-de-contaminacio/',
  'https://www.microplastics.cat/investigacio/',
  'https://www.microplastics.cat/microplastics-a-casa-meva/',
  'https://www.microplastics.cat/microplastics-a-catalunya/',
  'https://www.microplastics.cat/microplastics-en-el-cos-huma/',
  'https://www.microplastics.cat/que-son-els-microplastics/',
  'https://www.microplastics.cat/referencies/',
  'https://www.microplastics.cat/regulacio-europea/',
  'https://www.microplastics.cat/tipus-de-microplastics/',
  'https://www.microplastics.cat/transparencia/',
];

const readStructuredData = async (page) => {
  const scripts = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(scripts).toHaveLength(1);
  return JSON.parse(scripts[0])['@graph'];
};

const everyObjectIn = (value) => {
  if (value === null || typeof value !== 'object') return [];
  return [value, ...Object.values(value).flatMap(everyObjectIn)];
};

const isReference = (object) => Object.keys(object).join() === '@id';

for (const { path } of PUBLISHED_PAGES) {
  test(`${path} names its own www address as canonical`, async ({ page }) => {
    await page.goto(path);

    const canonical = page.locator('link[rel="canonical"]');
    const openGraphAddress = page.locator('meta[property="og:url"]');

    await expect(canonical).toHaveAttribute('href', `${SITE}${path}`);
    await expect(openGraphAddress).toHaveAttribute('content', `${SITE}${path}`);
  });

  test(`${path} has structured data whose references all resolve`, async ({ page }) => {
    await page.goto(path);

    const objects = everyObjectIn(await readStructuredData(page));
    const nodeIds = objects.filter((object) => !isReference(object)).map((object) => object['@id']);
    const referencedIds = objects.filter(isReference).map((object) => object['@id']);

    expect(referencedIds.filter((id) => !nodeIds.includes(id))).toEqual([]);
  });

  test(`${path} has the same breadcrumb in its structured data as on the page`, async ({ page }) => {
    await page.goto(path);

    const graph = await readStructuredData(page);
    const breadcrumbLists = graph.filter((node) => node['@type'] === 'BreadcrumbList');
    const structuredNames = breadcrumbLists.flatMap((list) => list.itemListElement.map((item) => item.name));
    const visibleNames = await page.locator('nav.breadcrumb > :is(a, [aria-current])').allTextContents();

    expect(structuredNames).toEqual(visibleNames);
  });
}

test('an article is a BlogPosting with its headline and publication date', async ({ page }) => {
  await page.goto('/blog/microplastics-al-cervell-2024/');

  const graph = await readStructuredData(page);
  const article = graph.find((node) => node['@type'] === 'BlogPosting');

  expect(article.headline).toBe('Microplàstics al cervell humà: l\'estudi de 2024 confirma l\'acumulació');
  expect(article.datePublished).toBe('2024-11-15');
});

test('every question of the structured data is visible on the page', async ({ page }) => {
  await page.goto('/que-son-els-microplastics/');

  const graph = await readStructuredData(page);
  const questions = graph.find((node) => node['@type'] === 'FAQPage').mainEntity.map((question) => question.name);

  expect(questions).toHaveLength(6);
  for (const question of questions) {
    await expect(page.getByText(question, { exact: true })).toBeVisible();
  }
});

test('the sitemap lists exactly the indexable pages', async ({ request }) => {
  const sitemap = await (await request.get('/sitemap.xml')).text();

  const addresses = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);

  expect(addresses.sort()).toEqual(INDEXABLE_ADDRESSES);
});

test('robots.txt names the sitemap of the www address', async ({ request }) => {
  const robots = await (await request.get('/robots.txt')).text();

  const sitemapLines = robots.split('\n').filter((line) => line.startsWith('Sitemap:'));

  expect(sitemapLines).toEqual(['Sitemap: https://www.microplastics.cat/sitemap.xml']);
});

test('llms.txt links every page of the sitemap and only pages that exist', async ({ request }) => {
  const llms = await (await request.get('/llms.txt')).text();

  const links = [...llms.matchAll(/\]\((https:\/\/www\.microplastics\.cat[^)]*)\)/g)].map((match) => match[1]);
  const missingFromLlms = INDEXABLE_ADDRESSES.filter((address) => !links.includes(address));

  expect(missingFromLlms).toEqual([]);
  for (const link of links) {
    const response = await request.get(link.replace(SITE, ''));
    expect(response.status(), link).toBe(200);
  }
});

test('the feed has the six articles, with www links and ids that never change', async ({ request }) => {
  const feed = await (await request.get('/feed.xml')).text();

  const entries = feed.split('<entry>').slice(1);
  const links = entries.map((entry) => entry.match(/<link href="(.*?)"/)[1]);
  const ids = entries.map((entry) => entry.match(/<id>(.*?)<\/id>/)[1]);

  expect(links).toEqual([
    'https://www.microplastics.cat/blog/on-comprar-sense-plastics-barcelona/',
    'https://www.microplastics.cat/blog/ia-per-detectar-microplastics/',
    'https://www.microplastics.cat/blog/microplastics-al-cervell-2024/',
    'https://www.microplastics.cat/blog/microplastics-i-trombosi-cerebral/',
    'https://www.microplastics.cat/blog/impacte-microplastics-salut-humana/',
    'https://www.microplastics.cat/blog/microplastics-risc-cardiovascular/',
  ]);
  expect(ids).toEqual([
    'https://microplastics.cat/blog/on-comprar-sense-plastics-barcelona/',
    'https://microplastics.cat/blog/ia-per-detectar-microplastics/',
    'https://microplastics.cat/blog/microplastics-al-cervell-2024/',
    'https://microplastics.cat/blog/microplastics-i-trombosi-cerebral/',
    'https://microplastics.cat/blog/impacte-microplastics-salut-humana/',
    'https://microplastics.cat/blog/microplastics-risc-cardiovascular/',
  ]);
});
