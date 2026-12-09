import { launch, context, baseUrl } from './lib.mjs';
const base = baseUrl('http://127.0.0.1:3999');
const browser = await launch();
const ctx = await context(browser, { width: 1280, height: 1100 });
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', e => errs.push(e.message));
let js = 0;
page.on('response', async (r) => {
  if (r.request().resourceType() !== 'script') return;
  const len = Number(r.headers()['content-length'] || 0);
  let size = len; if (!size) { try { size = (await r.body()).length; } catch {} }
  js += size;
});
await page.goto(base + '/lab/filters-plain', { waitUntil: 'networkidle' });
await page.waitForTimeout(300);
console.log('scripts:', (js / 1024).toFixed(1), 'KB | results server-rendered:', await page.locator('.filter-results li').count(), '| count line:', (await page.locator('.small.muted').nth(1).textContent()).trim(), '| panel links:', await page.locator('.filter-panel a').count());
// The link is a client-side route change, so the URL changes before the list does.
// Sample only once the results actually reflect the filter, otherwise the number is
// the pre-navigation count and measures nothing.
const t0 = Date.now();
await page.locator('.filter-panel a', { hasText: 'Ceramics' }).first().click();
const settled = await page.waitForFunction(() => location.search.includes('category=ceramics') && document.querySelectorAll('.filter-results li').length === 3, null, { polling: 10, timeout: 10000 }).then(() => true).catch(() => false);
console.log('category link -> results settled:', Date.now() - t0, 'ms | url:', page.url().replace(base, ''), '| results:', await page.locator('.filter-results li').count(), '| settled:', settled);
await page.goto(base + '/lab/filters-plain?category=ceramics', { waitUntil: 'domcontentloaded' });
await page.locator('details').nth(2).evaluate(el => el.setAttribute('open', ''));
const t1 = Date.now();
await page.locator('.filter-range button').click();
const settledBand = await page.waitForFunction(() => /max=/.test(location.search) && document.querySelectorAll('.filter-results li').length > 0, null, { polling: 10, timeout: 10000 }).then(() => true).catch(() => false);
console.log('price ceiling submit -> results settled:', Date.now() - t1, 'ms | url:', page.url().replace(base, ''), '| results:', await page.locator('.filter-results li').count(), '| settled:', settledBand);
await page.goto(base + '/lab/filters-plain?max=300', { waitUntil: 'domcontentloaded' });
console.log('empty state:', await page.locator('.notice--error').count(), '| text:', (await page.locator('.notice--error').first().textContent().catch(() => '')).trim());
await page.goto(base + '/lab/filters-plain', { waitUntil: 'networkidle' });
await page.screenshot({ path: '/downloads/lab-filters-plain.png', fullPage: false });
console.log('page errors:', errs.length ? errs.join(' | ') : 'none');
await browser.close();
