import { expect, test } from './fixtures.mjs';

const TAB_PAGES = [
  {
    path: '/',
    tabNames: ['Salut humana', 'Medi ambient', 'Ecosistema marí'],
    panelIds: ['#tab-salut', '#tab-medi', '#tab-oceanic'],
  },
  {
    path: '/microplastics-en-el-cos-huma/',
    tabNames: ['Inflamació', 'Disrupció hormonal', 'Risc cardiovascular'],
    panelIds: ['#tab-inflamacio', '#tab-hormonal', '#tab-cardiovascular'],
  },
];

for (const { path, tabNames, panelIds } of TAB_PAGES) {
  test.describe(`tabs of ${path}`, () => {
    test('a click shows the panel of that tab and hides the others', async ({ page }) => {
      await page.goto(path);
      const [firstTab, secondTab, thirdTab] = tabNames.map((name) => page.getByRole('tab', { name }));

      await secondTab.click();

      await expect(firstTab).toHaveAttribute('aria-selected', 'false');
      await expect(secondTab).toHaveAttribute('aria-selected', 'true');
      await expect(thirdTab).toHaveAttribute('aria-selected', 'false');
      await expect(page.locator(panelIds[0])).toBeHidden();
      await expect(page.locator(panelIds[1])).toBeVisible();
      await expect(page.locator(panelIds[2])).toBeHidden();
    });

    test('the arrow keys move to the next and previous tab and wrap around', async ({ page }) => {
      await page.goto(path);
      const [firstTab, , thirdTab] = tabNames.map((name) => page.getByRole('tab', { name }));

      await firstTab.focus();
      await page.keyboard.press('ArrowLeft');
      const selectedAfterArrowLeft = await page.evaluate(() => document.activeElement.textContent);
      await page.keyboard.press('ArrowRight');

      expect(selectedAfterArrowLeft).toBe(tabNames[2]);
      await expect(thirdTab).toHaveAttribute('aria-selected', 'false');
      await expect(firstTab).toBeFocused();
      await expect(firstTab).toHaveAttribute('aria-selected', 'true');
      await expect(page.locator(panelIds[0])).toBeVisible();
    });

    test('an arrow key with Alt is left to the browser', async ({ page }) => {
      await page.goto(path);
      const firstTab = page.getByRole('tab', { name: tabNames[0] });

      const isLeftToTheBrowser = await firstTab.evaluate((tab) => (
        tab.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', altKey: true, bubbles: true, cancelable: true }))
      ));

      expect(isLeftToTheBrowser).toBe(true);
      await expect(firstTab).toHaveAttribute('aria-selected', 'true');
    });

    test('End selects the last tab and Home the first', async ({ page }) => {
      await page.goto(path);
      const [firstTab, , thirdTab] = tabNames.map((name) => page.getByRole('tab', { name }));

      await firstTab.focus();
      await page.keyboard.press('End');
      const panelShownAfterEnd = await page.locator(panelIds[2]).isVisible();
      const focusedAfterEnd = await page.evaluate(() => document.activeElement.textContent);
      await page.keyboard.press('Home');

      expect(panelShownAfterEnd).toBe(true);
      expect(focusedAfterEnd).toBe(tabNames[2]);
      await expect(thirdTab).toHaveAttribute('aria-selected', 'false');
      await expect(firstTab).toBeFocused();
      await expect(firstTab).toHaveAttribute('aria-selected', 'true');
    });

    test('only the selected tab is in the Tab order', async ({ page }) => {
      await page.goto(path);
      const [firstTab, secondTab, thirdTab] = tabNames.map((name) => page.getByRole('tab', { name }));

      await secondTab.click();
      await page.keyboard.press('Tab');

      await expect(firstTab).toHaveJSProperty('tabIndex', -1);
      await expect(secondTab).toHaveJSProperty('tabIndex', 0);
      await expect(thirdTab).toHaveJSProperty('tabIndex', -1);
      await expect(page.locator(panelIds[1])).toBeFocused();
    });
  });
}
