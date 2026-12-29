import { existsSync, mkdtempSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';
import { isWarmImagesEntrypoint, normalizeBase, resolveWarmBase, warmImages } from '../scripts/warm-images.mjs';
import { applyFailedShippingQuote } from '../utils/failedShippingQuoteState.mjs';
import { applyShopRefreshFailure } from '../utils/shopRefreshFailure.mjs';
import { buildShopHref } from '../utils/shopFilters.mjs';

// Base URL and browser are configuration, not constants: the suite runs the same way
// on a laptop and in CI. CHROME_PATH wins, then the usual Chrome/Chromium locations.
const base = process.env.BASE_URL || `http://127.0.0.1:${process.env.PORT || 3999}`;
const chromePath = [
  process.env.CHROME_PATH,
  '/usr/bin/google-chrome',
  '/usr/bin/google-chrome-stable',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser'
].filter(Boolean).find((candidate) => existsSync(candidate));
const browser = await chromium.launch({
  ...(chromePath ? { executablePath: chromePath } : {}),
  args: ['--no-sandbox']
});
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await ctx.newPage();
// An uncaught exception in the page is a failure, not a note: a page that throws
// without breaking an assertion must not pass. Console errors stay non-fatal on
// purpose, because the suite deliberately provokes 400 and 404 API responses and
// the browser logs those as resource errors; they are printed for the reader.
const pageErrors = [];
const consoleErrors = [];
const resourceErrors = [];
page.on('pageerror', e => pageErrors.push('pageerror ' + e.message));
page.on('console', m => {
  if (m.type() !== 'error') return;
  const text = m.text();
  // The suite provokes 400 and 404 API responses on purpose, and the browser logs
  // those as resource-load failures. Every other console error is a real fault and
  // fails the run, same as an uncaught exception.
  if (/Failed to load resource/i.test(text)) resourceErrors.push(text);
  else consoleErrors.push(text);
});
let fails = 0;
let knownFails = 0;
let xpasses = 0;
// known=true marks a check that fails on the framework, not on the store; it is
// reported separately so a real regression cannot hide behind it. A known check that
// starts passing is an XPASS and fails the run: the defect is fixed, so the flag now
// hides the check, and the red is the instruction to remove it.
const safeLogText = (value) => String(value).replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]/g, char =>
  `\\u${char.codePointAt(0).toString(16).padStart(4, '0')}`
);
const ok = (cond, label, extra='', known=false) => {
  const safeLabel = safeLogText(label);
  const safeExtra = safeLogText(extra);
  if (cond && known) { xpasses++; console.log('XPASS ' + safeLabel + '  remove its known flag: it passes now'); return; }
  if (cond) { console.log('ok    ' + safeLabel); return; }
  if (known) { knownFails++; console.log('known ' + safeLabel + '  ' + safeExtra); return; }
  fails++;
  console.log('FAIL  ' + safeLabel + '  ' + safeExtra);
};
const txt = async s => ((await page.textContent(s).catch(()=>null)) ?? '').replace(/\s+/g,' ').trim();

const logControlSample = safeLogText('first\r\nsecond\u001b[31m');
ok(
  logControlSample === 'first\\u000d\\u000asecond\\u001b[31m',
  'test failure details escape line and terminal controls',
  logControlSample
);

if (process.platform !== 'win32') {
  const tempDir = mkdtempSync(join(tmpdir(), 'resux-warm-images-'));
  try {
    const warmImagesPath = resolve('scripts/warm-images.mjs');
    const warmImagesLink = join(tempDir, 'warm-images-link.mjs');
    symlinkSync(warmImagesPath, warmImagesLink);
    ok(
      isWarmImagesEntrypoint(pathToFileURL(warmImagesPath).href, warmImagesLink),
      'warm-image entry guard recognizes a symlink to the script'
    )
    ok(
      !isWarmImagesEntrypoint(pathToFileURL(warmImagesPath).href, join(tempDir, 'not-a-file.mjs')),
      'warm-image entry guard ignores a missing invocation path'
    );
  } finally {
    rmSync(tempDir, { recursive: true, force: true });
  }
}

const plainHttpBase = new URL('https://nun-studio.vercel.app');
plainHttpBase.protocol = 'http:';
const warmBaseCases = [
  { label: 'default origin', input: undefined, expected: 'https://nun-studio.vercel.app' },
  {
    label: 'NUN Vercel deployment origin',
    input: 'https://nun-studio-git-main-deloyvercel-2719s-projects.vercel.app/',
    expected: 'https://nun-studio-git-main-deloyvercel-2719s-projects.vercel.app'
  },
  { label: 'plain HTTP origin', input: plainHttpBase.origin, expected: null },
  { label: 'loopback host', input: 'http://127.0.0.1', expected: null },
  { label: 'metadata host', input: 'http://169.254.169.254', expected: null },
  { label: 'unrelated host', input: 'https://example.org', expected: null },
  { label: 'credential-host confusion', input: 'https://nun-studio.vercel.app@127.0.0.1', expected: null },
  { label: 'path suffix', input: 'https://nun-studio.vercel.app/private', expected: null },
  { label: 'query suffix', input: 'https://nun-studio.vercel.app/?url=127.0.0.1', expected: null }
];
for (const testCase of warmBaseCases) {
  let actual;
  let accepted = true;
  try {
    actual = normalizeBase(testCase.input);
  } catch {
    accepted = false;
  }
  const passed = testCase.expected === null ? !accepted : accepted && actual === testCase.expected;
  ok(passed, 'warm-image base: ' + testCase.label, testCase.expected === null ? (accepted ? actual : 'rejected') : actual);
}

// The command line takes the deployment to warm; only a missing argument falls back to production.
const deploymentBase = 'https://nun-studio-git-main-deloyvercel-2719s-projects.vercel.app';
ok(
  resolveWarmBase(['node', 'scripts/warm-images.mjs']) === 'https://nun-studio.vercel.app',
  'warm-image base: no argument warms the production origin',
  resolveWarmBase(['node', 'scripts/warm-images.mjs'])
);
ok(
  resolveWarmBase(['node', 'scripts/warm-images.mjs', deploymentBase + '/']) === deploymentBase,
  'warm-image base: the deployment argument is the origin warmed',
  resolveWarmBase(['node', 'scripts/warm-images.mjs', deploymentBase + '/'])
);

const warmedRequests = [];
const fakeFetch = async (url) => {
  warmedRequests.push(String(url));
  return {
    ok: true,
    status: 200,
    text: async () => '<img src="/__resux/image?url=a&amp;w=800">',
    arrayBuffer: async () => new ArrayBuffer(4)
  };
};
const quietLog = console.log;
console.log = () => {};
try {
  await warmImages(resolveWarmBase(['node', 'scripts/warm-images.mjs', deploymentBase]), fakeFetch);
} finally {
  console.log = quietLog;
}
const offOrigin = warmedRequests.filter((url) => !url.startsWith(deploymentBase + '/'));
ok(
  warmedRequests.length > 1 && offOrigin.length === 0,
  'warm run requests only the deployment origin it was given, never production',
  JSON.stringify({ requests: warmedRequests.length, first: warmedRequests[0], offOrigin: offOrigin.slice(0, 3) })
);

// 1. quick add from home
await page.goto(base + '/', { waitUntil: 'networkidle' });
await page.locator('.card__add').first().click();
await page.waitForTimeout(500);
ok((await txt('.cart-link__count')) === '1', 'home quick add updates header count', await txt('.cart-link__count'));

// 2. client navigation to cart, with a failed initial price request first
const abortCartPrice = (route) => route.abort()
await page.route('**/api/cart/price', abortCartPrice)
await page.click('a[href="/cart"]')
await page.waitForTimeout(1200)
ok(page.url().endsWith('/cart'), 'client navigation to cart', page.url())
await page.getByRole('button', { name: 'Retry price update' }).waitFor({ state: 'visible', timeout: 8000 })
const storedAfterInitialPriceFailure = await page.evaluate(() => JSON.parse(window.localStorage.getItem('nun-cart-v1') || '[]'))
ok(storedAfterInitialPriceFailure.length === 1 && storedAfterInitialPriceFailure[0].qty === 1, 'failed initial pricing leaves the saved cart intact', JSON.stringify(storedAfterInitialPriceFailure))
ok(await page.locator('.summary__row--total').count() === 0, 'failed initial pricing shows no made-up total')
await page.unroute('**/api/cart/price', abortCartPrice)
await page.getByRole('button', { name: 'Retry price update' }).click()
await page.waitForFunction(() => document.querySelector('.line') && document.querySelector('.summary__row--total strong'), null, { timeout: 8000 })
ok((await page.locator('.line').count()) === 1, 'cart shows one line after pricing loads', String(await page.locator('.line').count()))
const subtotal = (await page.locator(".summary__row").first().textContent()) || ""
ok(/1,850/.test(subtotal), 'subtotal is the vase price', subtotal)
const initialTotal = await txt('.summary__row--total strong')

// 3. quantity changes commit only after the server reprices them
await page.route('**/api/cart/price', abortCartPrice)
await page.locator('.line .qty button').last().click()
await page.getByRole('button', { name: 'Retry price update' }).waitFor({ state: 'visible', timeout: 8000 })
const failedQty = await txt('.line .qty span')
const failedQtyTotal = await txt('.summary__row--total strong')
const failedQtyStorage = await page.evaluate(() => JSON.parse(window.localStorage.getItem('nun-cart-v1') || '[]')[0]?.qty)
ok(failedQty === '1' && failedQtyTotal === initialTotal && failedQtyStorage === 1, 'failed quantity reprice leaves the prior quantity, total and storage unchanged', JSON.stringify({ failedQty, failedQtyTotal, initialTotal, failedQtyStorage }))
ok(await page.locator('a[href="/checkout"]').count() === 0, 'failed quantity update keeps checkout unavailable')
await page.unroute('**/api/cart/price', abortCartPrice)
await page.getByRole('button', { name: 'Retry price update' }).click()
await page.waitForFunction(() => document.querySelector('.line .qty span')?.textContent?.trim() === '2', null, { timeout: 8000 })
ok(await page.locator('a[href="/checkout"]').count() === 1, 'successful quantity retry makes checkout available')
const total = await txt('.summary__row--total strong')
ok(/3,700/.test(total), 'one quantity change commits after repricing: total 3,700', total)
const deliv = (await page.locator('.summary__row', { hasText: 'Delivery' }).first().textContent().catch(()=>'')) || ''
ok(/Free/.test(deliv), 'delivery row says Free at and above the threshold', deliv.replace(/\s+/g,' ').trim())

// 4. promo validation and removal preserve the previous pricing on failure
await page.fill('input[aria-label="Promo code"]', 'SLOW10')
const abortPromo = (route) => route.abort()
await page.route('**/api/promo', abortPromo)
await page.click('.promo-row .btn')
await page.getByRole('button', { name: 'Retry price update' }).waitFor({ state: 'visible', timeout: 8000 })
const failedPromo = { code: await page.locator('input[aria-label="Promo code"]').inputValue(), total: await txt('.summary__row--total strong'), discountRows: await page.locator('.summary__row', { hasText: 'SLOW10' }).count() }
ok(failedPromo.code === 'SLOW10' && /3,700/.test(failedPromo.total) && failedPromo.discountRows === 0, 'failed promo validation keeps the previous total and shows no discount', JSON.stringify(failedPromo))
ok(await page.locator('a[href="/checkout"]').count() === 0, 'failed promo update keeps checkout unavailable')
await page.unroute('**/api/promo', abortPromo)
await page.getByRole('button', { name: 'Retry price update' }).click()
await page.waitForFunction(() => document.querySelector('.summary__row--total strong')?.textContent?.includes('3,330'), null, { timeout: 8000 })
ok(await page.locator('a[href="/checkout"]').count() === 1, 'successful promo retry makes checkout available')
const totalAfter = await txt('.summary__row--total strong')
ok(/3,330/.test(totalAfter), 'promo SLOW10 takes 10% off after a successful reprice', totalAfter)

await page.route('**/api/cart/price', abortCartPrice)
await page.locator('.summary .line__remove').click()
await page.getByRole('button', { name: 'Retry price update' }).waitFor({ state: 'visible', timeout: 8000 })
const failedDropPromo = { total: await txt('.summary__row--total strong'), discountRows: await page.locator('.summary__row', { hasText: 'Slow Morning' }).count(), storedPromo: await page.evaluate(() => window.localStorage.getItem('nun-promo-v1')) }
ok(/3,330/.test(failedDropPromo.total) && failedDropPromo.discountRows === 1 && failedDropPromo.storedPromo === 'SLOW10', 'failed promo removal keeps the old promo, summary and storage', JSON.stringify(failedDropPromo))
await page.unroute('**/api/cart/price', abortCartPrice)
await page.getByRole('button', { name: 'Retry price update' }).click()
await page.waitForFunction(() => document.querySelector('.summary__row--total strong')?.textContent?.includes('3,700') && ![...document.querySelectorAll('.summary__row')].some(row => row.textContent?.includes('Slow Morning')), null, { timeout: 8000 })
ok(/3,700/.test(await txt('.summary__row--total strong')), 'promo removal clears only after the new pricing succeeds')

// Quantity/removal requests share the same staged path: a failed removal leaves the old line.
await page.route('**/api/cart/price', abortCartPrice)
await page.locator('.line .line__remove').click()
await page.getByRole('button', { name: 'Retry price update' }).waitFor({ state: 'visible', timeout: 8000 })
const failedRemoval = { lines: await page.locator('.line').count(), qty: await txt('.line .qty span'), total: await txt('.summary__row--total strong') }
ok(failedRemoval.lines === 1 && failedRemoval.qty === '2' && /3,700/.test(failedRemoval.total), 'failed removal preserves the previous cart line and total', JSON.stringify(failedRemoval))
await page.unroute('**/api/cart/price', abortCartPrice)
await page.getByRole('button', { name: 'Retry price update' }).click()
await page.waitForFunction(() => document.querySelector('.empty h2')?.textContent?.includes('Nothing in the cart yet'), null, { timeout: 8000 })
await page.goto(base + '/', { waitUntil: 'networkidle' })
await page.locator('.card__add').first().click()
await page.waitForTimeout(500)
await page.goto(base + '/cart', { waitUntil: 'networkidle' })
await page.waitForFunction(() => document.querySelector('.line'), null, { timeout: 8000 })
await page.fill('input[aria-label="Promo code"]', 'SLOW10')
await page.click('.promo-row .btn')
await page.waitForFunction(() => document.querySelector('.summary__row--total strong') && document.querySelector('.summary button.line__remove')?.textContent?.includes('Remove code'), null, { timeout: 8000 })


// 5. checkout flow
// 5. checkout fail-closed pricing and shipping fallbacks
await page.route('**/api/cart/price', abortCartPrice)
await page.goto(base + '/checkout', { waitUntil: 'networkidle' })
await page.getByRole('button', { name: 'Retry pricing' }).waitFor({ state: 'visible', timeout: 8000 })
const failedInitialPrice = {
  options: await page.locator('label.option').count(),
  total: await txt('.summary__row--total strong'),
  disabled: await page.locator('.checkout form button[type="submit"].btn--ink').isDisabled()
}
ok(failedInitialPrice.options === 0 && failedInitialPrice.total === '—' && failedInitialPrice.disabled, 'failed mount-time pricing shows no total or shipping and blocks order submission', JSON.stringify(failedInitialPrice))
await page.unroute('**/api/cart/price', abortCartPrice)
await page.getByRole('button', { name: 'Retry pricing' }).click()
await page.waitForFunction(() => document.querySelectorAll('label.option').length > 0 && document.querySelector('.checkout form button[type="submit"].btn--ink')?.disabled === false, null, { timeout: 10000 })

const abortShippingQuote = (route) => route.abort()
await page.goto(base + '/cart', { waitUntil: 'networkidle' })
await page.route('**/api/shipping/quote', abortShippingQuote)
await page.goto(base + '/checkout', { waitUntil: 'networkidle' })
await page.getByRole('button', { name: 'Retry quote' }).waitFor({ state: 'visible', timeout: 8000 })
const failedInitialQuote = {
  options: await page.locator('label.option').count(),
  delivery: ((await page.locator('.summary__row', { hasText: 'Delivery' }).first().textContent()) || '').replace(/\s+/g, ' ').trim(),
  total: await txt('.summary__row--total strong'),
  disabled: await page.locator('.checkout form button[type="submit"].btn--ink').isDisabled()
}
ok(failedInitialQuote.options === 0 && /Unavailable/.test(failedInitialQuote.delivery) && failedInitialQuote.total === '—' && failedInitialQuote.disabled, 'failed mount-time quote leaves no stale delivery or total and blocks order submission', JSON.stringify(failedInitialQuote))
await page.unroute('**/api/shipping/quote', abortShippingQuote)
await page.getByRole('button', { name: 'Retry quote' }).click()
await page.waitForFunction(() => document.querySelectorAll('label.option').length > 0 && document.querySelector('.checkout form button[type="submit"].btn--ink')?.disabled === false, null, { timeout: 10000 })

const oldShippingState = { options: [{ id: 'standard' }], shipping: 'standard', shippingError: '' }
const appliedFailure = applyFailedShippingQuote(oldShippingState, 4, 4, 'Giza', 'Giza')
ok(appliedFailure && oldShippingState.options.length === 0 && oldShippingState.shipping === '' && /Giza/.test(oldShippingState.shippingError), 'failed city quote clears the prior option and selection in the shared handler', JSON.stringify(oldShippingState))
const staleShippingState = { options: [{ id: 'standard' }], shipping: 'standard', shippingError: '' }
const staleFailureApplied = applyFailedShippingQuote(staleShippingState, 3, 4, 'Cairo', 'Giza')
ok(!staleFailureApplied && staleShippingState.options.length === 1 && staleShippingState.shipping === 'standard' && staleShippingState.shippingError === '', 'outdated city quote failure does not replace the current city state')
ok(page.url().endsWith('/checkout'), 'reached checkout', page.url())
await page.click('.checkout form button[type="submit"].btn--ink');   // submit empty to see validation
await page.waitForTimeout(700);
ok((await page.locator('.field__error').count()) > 0, 'empty submit shows field errors');
await page.fill('#name', 'Yasmine Hassan');
await page.fill('#email', 'yasmine@example.com');
await page.fill('#phone', '+20 100 111 2233');
await page.fill('#address', '12 Sharia 26 July, Zamalek, floor 2');
await page.selectOption('#city', 'Giza');
await page.waitForTimeout(600);
await page.click('.checkout form button[type="submit"].btn--ink');
await page.waitForTimeout(1800);
ok(/\/order\/NUN-/.test(page.url()), 'order placed and routed to the order page', page.url());
const orderId = page.url().split('/order/')[1].split('?')[0];
ok((await txt('.order-head h1')).length > 0, 'order page renders a heading');
ok((await txt('.summary__row--total strong')).includes('EGP'), 'order shows a total');

// 6. order is findable from the account page
await page.goto(base + '/account', { waitUntil: 'networkidle' });
await page.fill('input[aria-label="Email you ordered with"]', 'yasmine@example.com');
await page.click('.promo-row .btn');
await page.waitForTimeout(2000);
ok((await page.locator('.order-card').count()) === 1, 'account finds the new order', String(await page.locator('.order-card').count()));
ok((await page.textContent('.order-card')).includes(orderId), 'the order id matches', orderId);

// 7. seeded demo orders
await page.goto(base + '/account', { waitUntil: 'networkidle' });
await page.fill('input[aria-label="Email you ordered with"]', 'demo@nun.studio');
await page.click('.promo-row .btn');
await page.waitForTimeout(2000);
ok((await page.locator('.order-card').count()) === 2, 'demo account shows two seeded orders', String(await page.locator('.order-card').count()));

// 8. shop filters refetch in the browser
await page.goto(base + '/shop', { waitUntil: 'networkidle' });
const all = await page.locator('.card').count();
ok(all === 10, 'shop lists all ten objects', String(all));
const shopFailureState = { filters: { category: 'all' }, items: Array.from({ length: 10 }, (_, index) => index), stale: true, error: '', pendingFilters: { category: 'ceramics' } }
const previousShopItems = shopFailureState.items
const shopFailureApplied = applyShopRefreshFailure(shopFailureState, 7, 7)
ok(shopFailureApplied && shopFailureState.filters.category === 'all' && shopFailureState.items === previousShopItems && shopFailureState.items.length === 10 && shopFailureState.stale && /previous results/.test(shopFailureState.error), 'failed shop refresh keeps prior labels and products marked stale', JSON.stringify({ ...shopFailureState, items: shopFailureState.items.length }))
const staleShopFailureState = { items: [1, 2, 3], error: '' }
const staleShopFailureApplied = applyShopRefreshFailure(staleShopFailureState, 6, 7)
ok(!staleShopFailureApplied && staleShopFailureState.items.length === 3 && staleShopFailureState.error === '', 'outdated shop failure does not replace the current result')
// The link builder is the part that decides what a second click keeps, so it is checked
// directly: committed filters must not win over a request that is still in flight.
const committedShopFilters = { category: 'all', collection: 'all', sort: 'curated', max: 0, search: '' }
const pendingShopFilters = { category: 'ceramics', collection: 'all', sort: 'curated', max: 0, search: '' }
const pendingSortLink = buildShopHref(pendingShopFilters, { sort: 'price-asc' })
ok(pendingSortLink.includes('category=ceramics') && pendingSortLink.includes('sort=price-asc'), 'a pending category survives a second control change', pendingSortLink)
ok(buildShopHref(pendingShopFilters, {}) === '/shop?category=ceramics', 'a pending category still builds its own link', buildShopHref(pendingShopFilters, {}))
const committedSortLink = buildShopHref(committedShopFilters, { sort: 'price-asc' })
ok(!committedSortLink.includes('category=') && committedSortLink.includes('sort=price-asc'), 'with nothing pending the committed filters are used', committedSortLink)

let releasePendingCeramics
const pendingCeramics = new Promise(resolve => { releasePendingCeramics = resolve })
let heldCeramicsRequest = false
await page.route('**/api/products**', async route => {
  const url = new URL(route.request().url())
  if (!heldCeramicsRequest && url.searchParams.get('category') === 'ceramics' && url.searchParams.get('sort') === 'curated') {
    heldCeramicsRequest = true
    await pendingCeramics
  }
  await route.continue()
})
const categoryRequest = page.waitForRequest(request => {
  const url = new URL(request.url())
  return url.pathname === '/api/products' && url.searchParams.get('category') === 'ceramics' && url.searchParams.get('sort') === 'curated'
}).then(() => 'in place').catch(() => 'in place')
// A cold page can handle the click as a plain link, which renders the filtered page on the
// server instead of refetching in place. Both are correct for this control, so the test
// takes whichever happened rather than hanging on the one it expected.
await page.click('.chips .chip:has-text("Ceramics")')
const shopClickPath = await Promise.race([
  categoryRequest,
  page.waitForFunction(() => new URLSearchParams(location.search).get('category') === 'ceramics', null, { timeout: 20000 }).then(() => 'by navigation')
])
if (shopClickPath === 'by navigation') {
  // The URL changes before the new document is ready; wait for the filtered page itself.
  await page.waitForLoadState('load').catch(() => {})
  await page.waitForFunction(() => document.querySelector('.shop-head h1')?.textContent?.trim() === 'Ceramics', null, { timeout: 20000 })
}
const pendingSortHref = await page.locator('.sortmenu a:has-text("Price, low to high")').getAttribute('href')
ok(pendingSortHref?.includes('category=ceramics'), 'sort link keeps the selected category (' + shopClickPath + ')', pendingSortHref || '')
releasePendingCeramics()
await page.unroute('**/api/products**')
await page.waitForFunction(() => document.querySelector('.shop-head h1')?.textContent?.trim() === 'Ceramics' && document.querySelectorAll('.card').length === 3, null, { timeout: 10000 })
const ceramics = await page.locator('.card').count()
ok(ceramics === 3, 'category filter narrows to ceramics after results load', String(ceramics))
await page.click('.sortmenu summary');
await page.waitForTimeout(200);
await page.click('.sortmenu a:has-text("Price, low to high")');
await page.waitForTimeout(2200);
const firstPrice = await txt('.card__price');
ok(/1,250/.test(firstPrice), 'sort low to high puts the bowl first', firstPrice);
await page.click('.chip:has-text("Clear filters")');
await page.waitForTimeout(2200);
ok((await page.locator('.card').count()) === 10, 'clear filters restores ten', String(await page.locator('.card').count()));

// 9. product page finish + add
await page.goto(base + '/shop/giza-vase', { waitUntil: 'networkidle' });
await page.click('.swatch:has-text("Ink")');
await page.locator('.buy-row .qty button').last().click();
await page.click('.buy-row .btn--ink');
await page.waitForTimeout(600);
await page.click('a[href="/cart"]');
await page.waitForTimeout(1200);
const lines = await page.locator('.line').count();
ok(lines === 1, 'cart holds the line just added after the order cleared it', String(lines));

// 10. 404
const res = await page.goto(base + '/nope');
ok(res.status() === 404, 'unknown route is 404', String(res.status()));
ok((await txt('h1')).length > 0, '404 page renders its own heading');


// 11. journal
await page.goto(base + '/journal', { waitUntil: 'networkidle' });
ok((await txt('h1')).length > 0, 'journal renders a heading', await txt('h1'));
const posts = await page.locator('.journal-row').count();
ok(posts >= 2, 'journal lists several posts', String(posts));
await page.locator('.journal-row').first().click();
await page.waitForTimeout(1500);
ok(/\/journal\/[a-z0-9-]+/.test(page.url()), 'journal row opens a post', page.url());
const postBody = (await page.textContent('body')) || '';
ok(postBody.length > 800, 'post has real body copy', String(postBody.length));

// 12. collections
await page.goto(base + '/collections', { waitUntil: 'networkidle' });
ok((await txt('h1')).length > 0, 'collections renders a heading', await txt('h1'));
const collLinks = await page.locator('a[href^="/shop?collection="]').count();
ok(collLinks >= 3, 'collections links to three sets', String(collLinks));
await page.locator('a[href^="/shop?collection="]').first().click();
await page.waitForTimeout(2000);
ok(/collection=/.test(page.url()), 'collection link opens the filtered shop', page.url());
ok((await page.locator('.card').count()) > 0, 'collection grid has objects', String(await page.locator('.card').count()));

// 13. studio
await page.goto(base + '/studio', { waitUntil: 'networkidle' });
ok((await txt('h1')).length > 0, 'studio renders a heading', await txt('h1'));
ok((await page.locator('img').count()) >= 1, 'studio shows at least one image', String(await page.locator('img').count()));
ok((await page.locator('h2').count()) >= 2, 'studio has its sections', String(await page.locator('h2').count()));

// 14. product detail depth
await page.goto(base + '/shop/giza-vase', { waitUntil: 'networkidle' });
ok(/EGP/.test(await txt('.pdp__price')), 'pdp shows a price', await txt('.pdp__price'));
ok((await page.locator('.swatch').count()) >= 2, 'pdp offers finishes', String(await page.locator('.swatch').count()));
ok((await page.locator('.acc').count()) >= 1, 'pdp has the details accordion', String(await page.locator('.acc').count()));
ok((await page.locator('a[href^="/shop/"]').count()) >= 2, 'pdp links to related objects', String(await page.locator('a[href^="/shop/"]').count()));

// 15. search
await page.goto(base + '/shop?q=lamp', { waitUntil: 'networkidle' });
const found = await page.locator('.card').count();
ok(found >= 1 && found < 10, 'search narrows the grid', String(found));

// 16. cart survives a reload
await page.goto(base + '/shop/zaghloul-lamp', { waitUntil: 'networkidle' });
await page.click('.buy-row .btn--ink');
await page.waitForTimeout(800);
// The property is the count surviving the reload, not a particular number: earlier sections of
// this run leave their own objects in the cart, so the badge before the reload is the expectation.
const badgeBeforeReload = (await txt('.cart-link__count')).trim();
await page.waitForTimeout(400);
await page.reload({ waitUntil: 'networkidle' });
await page.waitForTimeout(1500);
const badgeAfterReload = (await txt('.cart-link__count')).trim();
// The snapshot declared in resux.config.ts is what carries the count across a load: the served HTML
// shows the stored value before the runtime exists, so a page that boots nothing still shows the cart.
ok(badgeAfterReload === badgeBeforeReload && Number(badgeAfterReload) > 0, 'cart survives a reload', JSON.stringify({ before: badgeBeforeReload, after: badgeAfterReload }));

// 16b. buying moves the badge and the stored count together, with no reload
// A context of its own so the numbers belong to this check, and it starts from an empty cart, which
// is the only state where "the badge did not move" cannot be mistaken for "it was already that
// number": on resuxjs 1.10.0 the badge froze at the seeded value here while storage went to 2 and 3.
const liveCtx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const live = await liveCtx.newPage();
const liveErrors = [];
live.on('pageerror', (e) => liveErrors.push('pageerror ' + e.message));
live.on('console', (m) => {
  if (m.type() === 'error' && !/Failed to load resource/i.test(m.text())) liveErrors.push(m.text());
});
const liveBadge = async () => ((await live.textContent('.cart-link__count').catch(() => null)) ?? '').trim();
// The stored count is exactly the number the snapshot reads before first paint, so it is the number
// the badge has to match after every interaction.
const liveStored = () => live.evaluate(() => {
  try {
    const parsed = JSON.parse(window.localStorage.getItem('nun-cart-count-v1') || 'null');
    return parsed && typeof parsed.count === 'number' ? parsed.count : null;
  } catch {
    return null;
  }
});
await live.goto(base + '/shop/zaghloul-lamp', { waitUntil: 'networkidle' });
const liveStart = { badge: await liveBadge(), stored: await liveStored() };
await live.click('.buy-row .btn--ink');
await live.waitForTimeout(900);
const liveFirstBuy = { badge: await liveBadge(), stored: await liveStored() };
// The reload is the point of the sequence: it is what makes the badge a seeded value rather than a
// binding that was already live. The defect this guards is the one after it, not before.
await live.reload({ waitUntil: 'networkidle' });
await live.waitForTimeout(1500);
const liveSeeded = { badge: await liveBadge(), stored: await liveStored() };
await live.click('.buy-row .btn--ink');
await live.waitForTimeout(900);
const liveSecondBuy = { badge: await liveBadge(), stored: await liveStored() };
await live.reload({ waitUntil: 'networkidle' });
await live.waitForTimeout(1500);
const liveAfterReload = { badge: await liveBadge(), stored: await liveStored() };
await liveCtx.close();
const liveReport = JSON.stringify({ start: liveStart, firstBuy: liveFirstBuy, seeded: liveSeeded, secondBuy: liveSecondBuy, afterReload: liveAfterReload, errors: liveErrors });
ok(liveStart.badge === '0' && liveStart.stored === null, 'the badge starts at 0 on an empty cart', liveReport);
ok(liveFirstBuy.badge === '1' && liveFirstBuy.stored === 1, 'the first buy moves the badge to 1', liveReport);
ok(liveSeeded.badge === '1' && liveSeeded.stored === 1, 'the reloaded page shows the seeded count', liveReport);
ok(liveSecondBuy.badge === '2' && liveSecondBuy.stored === 2, 'a buy after a seeded load moves the badge, not just storage', liveReport);
ok(liveAfterReload.badge === '2' && liveAfterReload.stored === 2, 'the reloaded page shows the stored count', liveReport);
ok(liveErrors.length === 0, 'the badge moved with no page or console error', liveReport);

// 17. the APIs answer honestly
const apiGet = async (path) => {
  const res = await fetch(base + path);
  return { status: res.status, body: await res.json().catch(() => null) };
};
const apiPost = async (path, body) => {
  const res = await fetch(base + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  return { status: res.status, body: await res.json().catch(() => null) };
};

const statusRes = await apiGet('/api/status');
ok(statusRes.body && statusRes.body.ok === true, 'status api answers', JSON.stringify(statusRes.body));

const sortedRes = await apiGet('/api/products?sort=price-asc&pageSize=24');
const priceList = ((sortedRes.body && sortedRes.body.items) || []).map((item) => Number(item.price));
const ascending = priceList.every((value, index) => index === 0 || priceList[index - 1] <= value);
ok(priceList.length > 0 && ascending, 'products api sorts by price', JSON.stringify(priceList));

const facetsRes = await apiGet('/api/facets');
const catCount = ((facetsRes.body && facetsRes.body.categories) || []).length;
ok(catCount >= 5, 'facets api returns categories', String(catCount));

const ordersRes = await apiGet('/api/orders?email=demo@nun.studio');
const orderList = (ordersRes.body && (ordersRes.body.orders || ordersRes.body.items)) || [];
ok(orderList.length === 2, 'orders api finds the seeded orders', String(orderList.length));

const promoRes = await apiPost('/api/promo', { code: 'NOPE', subtotal: 1850 });
ok(promoRes.body && promoRes.body.valid === false, 'promo api rejects a bad code', JSON.stringify(promoRes.body));

const newsRes = await apiPost('/api/newsletter', { email: 'not-an-email' });
ok(newsRes.status === 400, 'newsletter api rejects a bad address', String(newsRes.status));

const quoteRes = await apiPost('/api/shipping/quote', { city: 'Giza', subtotal: 1850 });
const quoteOptions = (quoteRes.body && quoteRes.body.options) || [];
ok(quoteOptions.length > 0, 'shipping api quotes Giza', String(quoteOptions.length));

// 12. lab routes: the islands and the plain builds are coverage, so the suite runs
// them. A lab page that stops rendering, stops validating or stops reaching the API
// is a failure here, not something only a manual probe would notice.
const labNoindex = async (path) => {
  const res = await page.request.get(base + path);
  const html = await res.text();
  return /<meta[^>]+name="robots"[^>]+content="noindex, nofollow"/.test(html);
};

await page.goto(base + '/lab/checkout', { waitUntil: 'networkidle' });
await page.waitForTimeout(700);
ok((await page.locator('#island-name').count()) === 1, 'lab checkout island mounts its form');
await page.locator('button', { hasText: 'Continue to payment' }).click();
await page.waitForTimeout(400);
const islandErrors = await page.locator('.island-errors li').count();
ok(islandErrors > 0, 'lab checkout island blocks an empty submit', String(islandErrors));
await page.fill('#island-name', 'Yasmine Hassan');
await page.fill('#island-email', 'yasmine@example.com');
await page.fill('#island-phone', '+20 100 111 2233');
await page.selectOption('#island-city', 'Cairo');
await page.waitForTimeout(200);
await page.locator('button', { hasText: 'Continue to payment' }).click();
const islandQuoted = await page.waitForFunction(() => /Delivery quoted/.test(document.body.innerText), null, { polling: 10, timeout: 10000 }).then(() => true).catch(() => false);
ok(islandQuoted, 'lab checkout island reaches the shipping quote');

await page.goto(base + '/lab/order', { waitUntil: 'networkidle' });
await page.waitForTimeout(700);
ok((await page.locator('.sheet-tabs button').count()) === 3, 'lab order sheet renders three tabs', String(await page.locator('.sheet-tabs button').count()));
await page.locator('.sheet-tabs button', { hasText: 'Delivery' }).click();
await page.waitForTimeout(300);
ok(/Delivery code for the courier/.test(await page.textContent('body')), 'lab order sheet tab switch reveals the delivery panel');
await page.locator('.sheet-actions button', { hasText: 'Open the dialog' }).click();
const dialogOpened = await page.waitForSelector('.confirm-modal', { state: 'visible', timeout: 5000 }).then(() => true).catch(() => false);
ok(dialogOpened, 'lab order sheet opens its dialog');
await page.locator('.confirm-modal button', { hasText: 'Close' }).click();
await page.waitForTimeout(200);
await page.locator('.sheet-actions button', { hasText: 'How codes work' }).click();
const popoverOpened = await page.waitForFunction(() => /No code, no box/.test(document.body.innerText), null, { polling: 10, timeout: 5000 }).then(() => true).catch(() => false);
ok(popoverOpened, 'lab order sheet opens its popover');
await page.mouse.click(640, 900);
await page.locator('.confirm-code').click({ position: { x: 20, y: 20 } });
await page.keyboard.type('912345', { delay: 20 });
await page.waitForTimeout(200);
await page.locator('.confirm-acc button', { hasText: 'Check the code' }).click();
const codeAccepted = await page.waitForFunction(() => /Code accepted|did not match/.test(document.body.innerText), null, { polling: 10, timeout: 8000 }).then(() => true).catch(() => false);
ok(codeAccepted && /Code accepted/.test(await page.textContent('body')), 'lab order sheet accepts the delivery code');

await page.goto(base + '/lab/checkout-plain', { waitUntil: 'networkidle' });
await page.locator('form.plain-form button').first().click();
await page.waitForTimeout(400);
ok((await page.locator('.notice--error li').count()) > 0, 'lab plain checkout blocks an empty submit');
await page.fill('#plain-name', 'Yasmine Hassan');
await page.fill('#plain-email', 'yasmine@example.com');
await page.fill('#plain-phone', '+20 100 111 2233');
await page.selectOption('#plain-city', 'Cairo');
await page.locator('form.plain-form button').first().click();
const plainQuoted = await page.waitForFunction(() => /Delivery quoted/.test(document.body.innerText), null, { polling: 10, timeout: 10000 }).then(() => true).catch(() => false);
ok(plainQuoted, 'lab plain checkout reaches the shipping quote');

await page.goto(base + '/lab/confirm-plain', { waitUntil: 'domcontentloaded' });
ok((await page.locator('.plain-table tr').count()) >= 4, 'lab confirmation renders the order server-side', String(await page.locator('.plain-table tr').count()));
await page.goto(base + '/lab/confirm-plain?code=9B2RM', { waitUntil: 'domcontentloaded' });
ok(/Code accepted/.test(await page.textContent('body')), 'lab confirmation accepts the delivery code');
await page.goto(base + '/lab/confirm-plain?code=WRONG', { waitUntil: 'domcontentloaded' });
ok(/did not match/.test(await page.textContent('body')), 'lab confirmation rejects a wrong code');

await page.goto(base + '/lab/filters-plain', { waitUntil: 'domcontentloaded' });
ok((await page.locator('.filter-results li').count()) > 0, 'lab filter panel renders results server-side', String(await page.locator('.filter-results li').count()));
await page.goto(base + '/lab/filters-plain?category=ceramics', { waitUntil: 'domcontentloaded' });
const labCeramics = await page.locator('.filter-results li').count();
ok(labCeramics > 0 && labCeramics < 10, 'lab filter panel narrows by category link', String(labCeramics));
await page.goto(base + '/lab/filters-plain?max=300', { waitUntil: 'domcontentloaded' });
ok((await page.locator('.notice--error').count()) === 1, 'lab filter panel renders its empty state');

// 13. Computed style, not just presence. The lab.css dedupe at cc2bfb0 deleted two rules
// that were overrides rather than duplicates: the gift-wrap switch lost its positioning and
// the plain form lost its grid. Every check above stayed green, because presence, text and
// class cannot see a rule disappear. These values can.
await page.goto(base + '/lab/checkout', { waitUntil: 'networkidle' });
const switchStyle = await page.evaluate(() => {
  const sw = document.querySelector('.island-switch');
  if (!sw) return null;
  const knob = sw.querySelector('span');
  if (!knob) return { noKnob: true };
  const cs = getComputedStyle(sw);
  const ks = getComputedStyle(knob);
  const sr = sw.getBoundingClientRect();
  const kr = knob.getBoundingClientRect();
  return {
    position: cs.position,
    box: Math.round(sr.width) + 'x' + Math.round(sr.height),
    background: cs.backgroundColor,
    border: cs.borderTopWidth + ' ' + cs.borderTopStyle,
    radius: cs.borderTopLeftRadius,
    knobPosition: ks.position,
    knobBox: Math.round(kr.width) + 'x' + Math.round(kr.height),
    knobOffset: Math.round(kr.left - sr.left) + ',' + Math.round(kr.top - sr.top)
  };
});
ok(switchStyle !== null && !switchStyle.noKnob, 'lab checkout draws the gift-wrap switch with its knob');
ok(switchStyle && switchStyle.position === 'relative', 'switch is a positioned ancestor for its knob', String(switchStyle && switchStyle.position));
ok(switchStyle && switchStyle.box === '46x26', 'switch track is 46x26', String(switchStyle && switchStyle.box));
ok(switchStyle && switchStyle.background === 'rgb(221, 214, 201)', 'switch track is the sand colour', String(switchStyle && switchStyle.background));
ok(switchStyle && switchStyle.border === '1px solid' && switchStyle.radius === '999px', 'switch track keeps its hairline border and pill radius', JSON.stringify(switchStyle && [switchStyle.border, switchStyle.radius]));
ok(switchStyle && switchStyle.knobPosition === 'absolute' && switchStyle.knobBox === '20x20', 'knob is absolutely placed and 20x20', JSON.stringify(switchStyle && [switchStyle.knobPosition, switchStyle.knobBox]));
ok(switchStyle && switchStyle.knobOffset === '3,3', 'knob sits 3,3 inside the track', String(switchStyle && switchStyle.knobOffset));

const formStyle = () => page.evaluate(() => {
  const form = document.querySelector('.plain-form');
  if (!form) return null;
  const label = form.querySelector('label');
  const input = form.querySelector('input');
  const cs = getComputedStyle(form);
  const ls = label && getComputedStyle(label);
  const ir = input && input.getBoundingClientRect();
  return {
    display: cs.display,
    maxWidth: cs.maxWidth,
    gap: cs.gap,
    labelTransform: ls && ls.textTransform,
    inputBox: ir && Math.round(ir.width) + 'x' + Math.round(ir.height)
  };
});
for (const path of ['/lab/checkout-plain', '/lab/confirm-plain']) {
  await page.goto(base + path, { waitUntil: 'domcontentloaded' });
  const form = await formStyle();
  ok(form !== null, 'plain form renders: ' + path);
  ok(form && form.display === 'grid', 'plain form is a grid: ' + path, String(form && form.display));
  ok(form && form.maxWidth === '620px' && form.gap === '8px', 'plain form keeps its 620px column and 8px gap: ' + path, JSON.stringify(form && [form.maxWidth, form.gap]));
  ok(form && form.labelTransform === 'uppercase', 'plain form labels stay uppercase: ' + path, String(form && form.labelTransform));
  ok(form && form.inputBox === '150x44', 'plain form inputs keep their size: ' + path, String(form && form.inputBox));
}

// The success notice is an <output> (native status role) rather than a <p role="status">, and
// inline output is a different box from a block one: 408x43 against 620x48, which is a visible
// reflow. Assert the box, not just the text.
await page.goto(base + '/lab/confirm-plain?code=9B2RM', { waitUntil: 'networkidle' });
const notice = await page.evaluate(() => {
  const el = document.querySelector('.plain-ok');
  if (!el) return null;
  const cs = getComputedStyle(el);
  const r = el.getBoundingClientRect();
  return { tag: el.tagName, role: el.getAttribute('role'), display: cs.display, box: Math.round(r.width) + 'x' + Math.round(r.height) };
});
ok(notice !== null, 'plain confirmation shows the accepted-code notice');
ok(notice && notice.tag === 'OUTPUT', 'notice uses the native output element', String(notice && notice.tag));
// The property, not the spelling: an explicit role="status" on <output> is redundant (Web:S6822),
// so the element carries no role attribute and the role has to come from the implicit mapping.
const cdp = await page.context().newCDPSession(page);
await cdp.send('Accessibility.enable');
const { root: axRoot } = await cdp.send('DOM.getDocument', { depth: -1 });
const { nodeId: noticeNode } = await cdp.send('DOM.querySelector', { nodeId: axRoot.nodeId, selector: '.plain-ok' });
const { nodes: axNodes } = await cdp.send('Accessibility.getPartialAXTree', { nodeId: noticeNode, fetchRelatives: false });
const axRole = axNodes[0] && axNodes[0].role && axNodes[0].role.value;
await cdp.detach();
ok(axRole === 'status', 'notice exposes the status role to assistive tech', String(axRole));
ok(notice && notice.display === 'block' && notice.box === '620x48', 'notice keeps its full-width block box', JSON.stringify(notice && [notice.display, notice.box]));

// filters-plain draws no .plain-form; its layout is the two-column filter panel, which the
// same dedupe could have flattened without any check noticing.
await page.goto(base + '/lab/filters-plain', { waitUntil: 'networkidle' });
const filterLayout = await page.evaluate(() => {
  const el = document.querySelector('.filter-layout');
  if (!el) return null;
  const cs = getComputedStyle(el);
  return { display: cs.display, columns: cs.gridTemplateColumns };
});
ok(filterLayout !== null, 'filter panel renders its layout container');
ok(filterLayout && filterLayout.display === 'grid', 'filter panel is a two-column grid', String(filterLayout && filterLayout.display));
ok(filterLayout && /^240px /.test(filterLayout.columns), 'filter panel keeps its 240px sidebar column', String(filterLayout && filterLayout.columns));

// The lab video page is the store's only ResuxVideo, and the element is what has to be
// checked: a 200 on the file proves nothing about whether the media decoded.
await page.goto(base + '/lab/video', { waitUntil: 'networkidle' });
const shellCount = await page.locator('[data-rx-video-shell="true"]').count();
ok(shellCount === 1, 'lab video page renders one player shell', String(shellCount));
const media = await page.evaluate(async () => {
  const video = document.querySelector('video');
  if (!video) return { missing: true };
  await new Promise((resolve) => {
    if (video.readyState >= 1 || video.error) return resolve();
    video.addEventListener('loadedmetadata', resolve, { once: true });
    video.addEventListener('error', resolve, { once: true });
    setTimeout(resolve, 8000);
  });
  return {
    error: video.error ? video.error.code + ' ' + video.error.message : null,
    readyState: video.readyState,
    videoWidth: video.videoWidth,
    videoHeight: video.videoHeight,
    poster: video.getAttribute('poster'),
    currentSrc: video.currentSrc.replace(location.origin, ''),
  };
});
ok(media.missing !== true, 'lab video page renders a video element');
ok(media.error === null, 'video element reports no media error', String(media.error));
ok(media.readyState >= 1, 'video element reached readyState >= 1', String(media.readyState));
ok(media.videoWidth > 0 && media.videoHeight > 0, 'video element decoded real dimensions', media.videoWidth + 'x' + media.videoHeight);
ok(media.poster === '/images/carafe.webp', 'video element carries its poster', String(media.poster));
ok(media.currentSrc === '/media/lab-video.mp4', 'video element loaded the clip it was given', String(media.currentSrc));

// The path the framework change has to carry: a page with no video navigating client-side to one with a video.
await page.goto(base + '/lab/filters-plain', { waitUntil: 'networkidle' });
await page.click('a[href="/lab/video"]');
await page.waitForSelector('[data-rx-video-shell="true"]', { timeout: 10000 }).catch(() => {});
const navigated = await page.evaluate(async () => {
  const video = document.querySelector('video');
  if (!video) return { missing: true };
  await new Promise((resolve) => {
    if (video.readyState >= 1 || video.error) return resolve();
    video.addEventListener('loadedmetadata', resolve, { once: true });
    video.addEventListener('error', resolve, { once: true });
    setTimeout(resolve, 8000);
  });
  return { error: video.error ? video.error.code : null, videoWidth: video.videoWidth };
});
ok(page.url().endsWith('/lab/video'), 'client navigation reaches the video page', page.url());
ok(navigated.missing !== true && navigated.error === null && navigated.videoWidth > 0, 'video decodes after client-side navigation', JSON.stringify(navigated));

// 14. Both cart-backed pages must render the state the browser is actually in. The cart lives
// in this browser, so the server cannot know it: before this fix a hard refresh of /cart left a
// blank band between the header and the footer, and a hard refresh of /checkout left the heading
// and the copy with no form under them. Neither page may claim the cart is empty while it is
// still unknown, so the pending state is also what a page without JavaScript shows.
await page.goto(base + '/cart', { waitUntil: 'networkidle' });
const cartState = await page.evaluate(() => ({
  state: !!document.querySelector('.cart-pending, .empty, .cart'),
  len: document.body.innerText.replace(/\s+/g, ' ').trim().length
}));
ok(cartState.state, 'cart page renders a state with JavaScript on', JSON.stringify(cartState));
// This one cannot fail: the header and footer alone clear 300 characters, so it is a sanity net
// against an empty body, not proof that the page rendered. The proof is the assertion above.
ok(cartState.len > 300, 'cart page is not blank with JavaScript on', String(cartState.len));
// The live pending line must stay visible while scripts run, otherwise the noscript rule that
// hides it without scripts has hidden it everywhere. Probed with a throwaway element so the
// assertion does not depend on the pending block still being on screen once the cart is read.
const liveProbe = await page.evaluate(() => {
  const host = document.querySelector('.wrap');
  if (!host) return 'no-wrap';
  const el = document.createElement('p');
  el.className = 'muted cart-pending__live';
  host.appendChild(el);
  const display = getComputedStyle(el).display;
  el.remove();
  return display;
});
ok(liveProbe !== 'none', 'the live pending line stays visible when scripts are on', liveProbe);

for (const path of ['/cart', '/checkout']) {
  const noJsCtx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1280, height: 900 } });
  const noJsPage = await noJsCtx.newPage();
  await noJsPage.goto(base + path, { waitUntil: 'domcontentloaded' });
  const noJs = await noJsPage.evaluate(() => {
    const text = document.body.innerText.replace(/\s+/g, ' ').trim();
    const live = document.querySelector('.cart-pending__live');
    return {
      pending: !!document.querySelector('.cart-pending'),
      empty: !!document.querySelector('.empty'),
      kept: /kept in this browser/i.test(text),
      contact: /studio@nun\.studio/.test(text),
      liveInDom: !!live,
      liveDisplay: live ? getComputedStyle(live).display : null
    };
  });
  await noJsCtx.close();
  ok(noJs.pending, path + ' shows the pending state without JavaScript', JSON.stringify(noJs));
  ok(noJs.kept && noJs.contact, path + ' says the cart is kept in this browser and gives the studio address', JSON.stringify(noJs));
  ok(!noJs.empty, path + ' does not claim the cart is empty without JavaScript', JSON.stringify(noJs));
  ok(noJs.liveInDom && noJs.liveDisplay === 'none', path + ' hides the live pending line when scripts are off', JSON.stringify(noJs));
}

for (const path of ['/lab/checkout', '/lab/checkout-plain', '/lab/confirm-plain', '/lab/filters-plain', '/lab/order', '/lab/video']) {
  ok(await labNoindex(path), 'lab route is noindex: ' + path);
}
ok(!(await labNoindex('/shop')), 'shop page carries no noindex');

// 15. A hard load must restore the cart itself, not only the copy around it. The pending state
// made these pages look honest while the cart was still empty after a refresh, so these
// assertions are on the cart's own numbers: the line, the subtotal and the total, plus the
// checkout form and the order it would place. They are marked known while the page resumes on
// interaction only; the fix is a per-page resume-at-load opt-in, and when it lands these go ok.
// Money is read from the last number in a row, because a row can start with something else: a
// promo row reads "STUDIO10 − EGP 185", where the first number is the code, not the money.
const lastNum = (value) => {
  const found = String(value).match(/[\d,]+(?:\.\d+)?/g) || [];
  return found.length === 0 ? 0 : Number(found[found.length - 1].replace(/,/g, ''));
};
const hardCtx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const hard = await hardCtx.newPage();
// Same listeners as the main page. This is the page where a resume or hydration fault would
// surface, so leaving it out of the "no uncaught page error" assertions would hide exactly the
// failure these checks exist to catch.
hard.on('pageerror', e => pageErrors.push('pageerror on the hard-load page ' + e.message));
hard.on('console', m => {
  if (m.type() !== 'error') return;
  const text = m.text();
  if (/Failed to load resource/i.test(text)) resourceErrors.push(text);
  else consoleErrors.push(text);
});
await hard.goto(base + '/', { waitUntil: 'networkidle' });
const cardPrice = ((await hard.textContent('.card__price').catch(() => null)) ?? '').replace(/\s+/g, ' ').trim();
await hard.locator('.card__add').first().click();
await hard.waitForTimeout(600);
const badgeAfterAdd = ((await hard.textContent('.cart-link__count').catch(() => null)) ?? '').trim();
// Error counters are read before the hard load and compared after it: a resume that throws, or a
// hydration fault that logs, has to fail this run rather than pass quietly. Silence is exactly how
// the first attempt at this fix looked like it worked when it did not.
const errorsBeforeHardLoad = { page: pageErrors.length, console: consoleErrors.length };
await hard.goto(base + '/cart', { waitUntil: 'domcontentloaded' });
// How long the customer waits between the page arriving and the cart lines being in the DOM, so
// the decision about whether a brief fill-in is acceptable has a number on it rather than an
// impression. Measured from when the domcontentloaded goto resolved, and from first paint where
// the browser reports one.
const dclAt = Date.now();
let cartLinesInDom = null;
for (let i = 0; i < 60; i += 1) {
  const seen = await hard.evaluate(() => ({
    lines: document.querySelectorAll('.line').length,
    now: performance.now(),
    firstPaint: (performance.getEntriesByName('first-paint')[0] || {}).startTime ?? null
  }));
  if (seen.lines > 0) {
    cartLinesInDom = {
      lines: seen.lines,
      msAfterDCL: Date.now() - dclAt,
      pageMs: Math.round(seen.now),
      firstPaintMs: seen.firstPaint === null ? null : Math.round(seen.firstPaint),
      msAfterFirstPaint: seen.firstPaint === null ? null : Math.round(seen.now - seen.firstPaint)
    };
    break;
  }
  await hard.waitForTimeout(100);
}
console.log('[measure] cart lines in the DOM after a hard load: ' + (cartLinesInDom ? JSON.stringify(cartLinesInDom) : 'never appeared within 6 s'));
const hardLoadErrors = [...pageErrors.slice(errorsBeforeHardLoad.page), ...consoleErrors.slice(errorsBeforeHardLoad.console)];
// Rows are selected by their label, not by their position: the discount and free-delivery rows
// come and go, so row order is not a contract.
const rowByLabel = async (pattern) => {
  for (const row of await hard.locator('.summary__row').all()) {
    const text = ((await row.textContent()) ?? '').replace(/\s+/g, ' ').trim();
    if (pattern.test(text)) return text;
  }
  return '';
};
const hardCart = {
  badge: ((await hard.textContent('.cart-link__count').catch(() => null)) ?? '').trim(),
  lines: await hard.locator('.line').count(),
  subtotal: await rowByLabel(/^subtotal/i),
  delivery: await rowByLabel(/^delivery/i),
  discount: await rowByLabel(/−/),
  total: ((await hard.textContent('.summary__row--total').catch(() => null)) ?? '').replace(/\s+/g, ' ').trim(),
  price: cardPrice
};
ok(badgeAfterAdd === '1', 'the quick add puts one object in the cart', badgeAfterAdd);
ok(hardCart.lines === 1 && hardLoadErrors.length === 0, 'a hard load of /cart resumes with no interaction and no page or console error', JSON.stringify({ ...hardCart, errors: hardLoadErrors }));
ok(lastNum(hardCart.subtotal) === lastNum(cardPrice) && lastNum(cardPrice) > 0, 'a hard load of /cart restores the subtotal', JSON.stringify(hardCart));
// Equality with subtotal minus discount plus delivery, not a lower bound: a doubled, stale or
// wrongly-shipped total would still clear "at least the item price".
const cartExpectedTotal = lastNum(hardCart.subtotal) - lastNum(hardCart.discount) + lastNum(hardCart.delivery);
ok(lastNum(hardCart.total) === cartExpectedTotal && lastNum(hardCart.total) > 0, 'a hard load of /cart restores the total', JSON.stringify(hardCart) + ' expected ' + cartExpectedTotal);
await hard.goto(base + '/checkout', { waitUntil: 'networkidle' });
await hard.waitForTimeout(1200);
const hardCheckout = {
  name: await hard.locator('#name').count(),
  email: await hard.locator('#email').count(),
  summaryLines: await hard.locator('.summary .spread').count(),
  subtotal: await rowByLabel(/^subtotal/i),
  delivery: await rowByLabel(/^delivery/i),
  discount: await rowByLabel(/−/),
  total: ((await hard.textContent('.summary__row--total').catch(() => null)) ?? '').replace(/\s+/g, ' ').trim()
};
const checkoutExpectedTotal = lastNum(hardCheckout.subtotal) - lastNum(hardCheckout.discount) + lastNum(hardCheckout.delivery);
ok(hardCheckout.name === 1 && hardCheckout.email === 1, 'a hard load of /checkout shows the form', JSON.stringify(hardCheckout));
ok(hardCheckout.summaryLines === 1 && lastNum(hardCheckout.total) === checkoutExpectedTotal && lastNum(hardCheckout.total) > 0, 'a hard load of /checkout shows the order it will place', JSON.stringify(hardCheckout) + ' expected ' + checkoutExpectedTotal);
await hardCtx.close();

await browser.close();
for (const message of pageErrors) ok(false, 'no uncaught page error', message);
for (const message of consoleErrors) ok(false, 'no console errors beyond the deliberate resource failures', message);
if (resourceErrors.length) console.log('deliberate resource-load failures: ' + resourceErrors.length);
if (xpasses > 0) console.log(xpasses + ' XPASS: a known flag now passes, remove it');
console.log(fails === 0 && xpasses === 0 ? 'ALL PASS' + (knownFails ? ' (' + knownFails + ' known framework failures)' : '') : fails + ' FAILURES' + (xpasses ? ', ' + xpasses + ' XPASS' : ''));
// A printed failure that exits 0 is a false green: CI must see the exit code. An XPASS has to
// fail too, otherwise a fixed defect keeps passing as "known" and nothing announces the fix.
process.exit(fails > 0 || xpasses > 0 ? 1 : 0);
