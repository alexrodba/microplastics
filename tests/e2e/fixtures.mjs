import { test as base, expect } from '@playwright/test';

// Every test fails if the page contacts another site. Playwright gives the route a
// test adds priority over this one, so a test can answer for another site on purpose.
export const test = base.extend({
  page: async ({ page, baseURL }, use) => {
    const outsideRequests = [];
    await page.route((url) => url.origin !== baseURL, (route) => {
      outsideRequests.push(route.request().url());
      return route.abort();
    });
    await use(page);
    expect(outsideRequests).toEqual([]);
  },
});

export { expect };
