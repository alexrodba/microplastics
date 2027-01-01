import { expect, test } from './fixtures.mjs';

const FOOTER_LINKS = [
  { name: 'Què són', path: '/que-son-els-microplastics/', heading: 'Què són els microplàstics?' },
  { name: 'Salut', path: '/microplastics-en-el-cos-huma/', heading: 'Microplàstics al cos humà' },
  { name: 'Com reduir-los', path: '/com-reduir-els-microplastics/', heading: 'Com reduir els microplàstics' },
  { name: 'Fonts', path: '/fonts-de-contaminacio/', heading: 'D\'on provenen els microplàstics?' },
  { name: 'Blog', path: '/blog/', heading: 'Blog: novetats i articles' },
  { name: 'Referències', path: '/referencies/', heading: 'Referències i bibliografia' },
  { name: 'Privacitat', path: '/politica-de-privacitat/', heading: 'Política de Privacitat' },
  { name: 'Transparència', path: '/transparencia/', heading: 'Transparència' },
];

// Nine pages are wider than a mobile screen and are not in this list: the page that
// explains what microplastics are, the health page, the research page, the privacy
// policy and every article but the one about the brain.
const PAGES_THAT_FIT_A_MOBILE_SCREEN = [
  '/',
  '/tipus-de-microplastics/',
  '/fonts-de-contaminacio/',
  '/microplastics-a-casa-meva/',
  '/microplastics-a-catalunya/',
  '/regulacio-europea/',
  '/com-reduir-els-microplastics/',
  '/referencies/',
  '/transparencia/',
  '/blog/',
  '/blog/microplastics-al-cervell-2024/',
];

test.describe('on a desktop screen', () => {
  test.skip(({ isMobile }) => isMobile, 'The header menu is hidden up to 700px wide');

  test('the header menu opens the health page', async ({ page }) => {
    await page.goto('/');

    await page.getByRole('navigation', { name: 'Principal' }).getByRole('link', { name: 'Salut' }).click();

    await expect(page).toHaveURL('/microplastics-en-el-cos-huma/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Microplàstics al cos humà');
  });

  test('the header menu opens the blog, and the blog its first article', async ({ page }) => {
    await page.goto('/');

    await page.getByRole('navigation', { name: 'Principal' }).getByRole('link', { name: 'Blog' }).click();
    await page.getByRole('article').first().getByRole('link', { name: 'Llegir article →' }).click();

    await expect(page).toHaveURL('/blog/on-comprar-sense-plastics-barcelona/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('On comprar sense plàstics a Barcelona: guia de botigues zero waste');
  });

  test('the skip link is the first Tab stop and moves the focus to the content', async ({ page }) => {
    await page.goto('/que-son-els-microplastics/');

    await page.keyboard.press('Tab');
    const firstTabStop = await page.evaluate(() => document.activeElement.textContent);
    await page.keyboard.press('Enter');

    expect(firstTabStop).toBe('Salta al contingut');
    await expect(page.getByRole('main')).toBeFocused();
  });

  test('a menu link focused with the keyboard has a visible outline', async ({ page }) => {
    await page.goto('/');
    const menuLink = page.getByRole('navigation', { name: 'Principal' }).getByRole('link', { name: 'Què són' });

    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');

    await expect(menuLink).toBeFocused();
    await expect(menuLink).toHaveCSS('outline-style', 'solid');
  });

  test('the breadcrumb of an article links to the home page and the blog', async ({ page }) => {
    await page.goto('/blog/microplastics-al-cervell-2024/');

    const breadcrumb = page.getByRole('navigation', { name: 'Fil d\'Ariadna' });

    await expect(breadcrumb.getByRole('link', { name: 'Inici' })).toHaveAttribute('href', '/');
    await expect(breadcrumb.getByRole('link', { name: 'Blog' })).toHaveAttribute('href', '/blog/');
    await expect(breadcrumb.locator('[aria-current="page"]')).toHaveText('Microplàstics al cervell');
    await expect(breadcrumb.locator(':scope > :last-child')).toHaveAttribute('aria-current', 'page');
  });
});

test.describe('on a mobile screen', () => {
  test.skip(({ isMobile }) => !isMobile, 'The desktop screen has the header menu');

  for (const { name, path, heading } of FOOTER_LINKS) {
    test(`the footer link "${name}" opens ${path}`, async ({ page }) => {
      await page.goto('/');

      await page.getByRole('contentinfo').getByRole('link', { name, exact: true }).click();

      await expect(page).toHaveURL(path);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
    });
  }

  for (const path of PAGES_THAT_FIT_A_MOBILE_SCREEN) {
    test(`${path} has no horizontal scroll`, async ({ page }) => {
      await page.goto(path);

      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

      expect(overflow).toBe(0);
    });
  }
});
