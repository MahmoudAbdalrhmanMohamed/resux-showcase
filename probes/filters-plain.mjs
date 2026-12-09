// The plain filter panel: disclosures, query-param links, a native range form.
import { runFlow } from './run-flow.mjs';

await runFlow({
  name: '/lab/filters-plain',
  path: '/lab/filters-plain',
  height: 1100,
  steps: [
    { label: 'scripts', timed: false, run: ({ scripts }) => `${scripts().kb} KB` },
    { label: 'results server-rendered', timed: false, run: async ({ page }) => `${await page.locator('.filter-results li').count()} results, ${await page.locator('.filter-panel a').count()} panel links` },
    {
      label: 'category link -> results settled',
      run: async ({ page, base }) => {
        await page.locator('.filter-panel a', { hasText: 'Ceramics' }).first().click();
        const settled = await page
          .waitForFunction(() => location.search.includes('category=ceramics') && document.querySelectorAll('.filter-results li').length === 3, null, { polling: 10, timeout: 10000 })
          .then(() => true)
          .catch(() => false);
        return `url: ${page.url().replace(base, '')} | results: ${await page.locator('.filter-results li').count()} | settled: ${settled}`;
      }
    },
    {
      label: 'price form -> results settled',
      run: async ({ page, base }) => {
        await page.goto(base + '/lab/filters-plain?category=ceramics', { waitUntil: 'domcontentloaded' });
        await page.locator('details').nth(2).evaluate((el) => el.setAttribute('open', ''));
        await page.locator('.filter-range button').click();
        const settled = await page
          .waitForFunction(() => /max=/.test(location.search) && document.querySelectorAll('.filter-results li').length > 0, null, { polling: 10, timeout: 10000 })
          .then(() => true)
          .catch(() => false);
        return `url: ${page.url().replace(base, '')} | results: ${await page.locator('.filter-results li').count()} | settled: ${settled}`;
      }
    },
    {
      label: 'empty state',
      timed: false,
      run: async ({ page, base }) => {
        await page.goto(base + '/lab/filters-plain?max=300', { waitUntil: 'domcontentloaded' });
        return String(await page.locator('.notice--error').count());
      }
    },
    { label: 'screenshot', timed: false, run: async ({ page }) => { await page.screenshot({ path: '/downloads/lab-filters-plain.png' }); return 'saved'; } }
  ]
});
