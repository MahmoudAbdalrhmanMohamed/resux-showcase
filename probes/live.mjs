import { chromium } from 'playwright-core';
const base = process.env.BASE || 'https://nun-studio.vercel.app';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', e => errs.push('pageerror: ' + e.message));
const txt = async (s) => ((await page.textContent(s).catch(() => null)) ?? '').replace(/\s+/g, ' ').trim();
const rows = async () => (await page.locator('.summary__row').allTextContents()).map(r => r.replace(/\s+/g, ' ').trim());

await page.goto(base + '/', { waitUntil: 'networkidle' });
console.log('home h1:', await txt('h1'));
console.log('home cards:', await page.locator('.card').count());

await page.click('.nav a[href="/shop"]');
await page.waitForSelector('h1');
await page.waitForTimeout(800);
console.log('shop url:', new URL(page.url()).pathname, 'grid items:', await page.locator('.grid > *').count());
const facet = page.locator('.facet a, .facets a').filter({ hasText: /Ceramics|Table|Light|Textile/i }).first();
if (await facet.count()) {
  const label = (await facet.textContent()).replace(/\s+/g, ' ').trim();
  await facet.click();
  await page.waitForTimeout(1500);
  console.log('after filter', JSON.stringify(label), '->', page.url().replace(base, ''), 'items:', await page.locator('.grid > *').count());
}

await page.goto(base + '/shop/giza-vase', { waitUntil: 'networkidle' });
console.log('pdp price:', await txt('.buy-row, .pdp'));
await page.click('.buy-row .btn--ink');
await page.waitForTimeout(600);
await page.click('a[href="/cart"]');
await page.waitForTimeout(1500);
console.log('cart rows (settled):', JSON.stringify(await rows()));
await page.screenshot({ path: '/downloads/live-cart-below.png' });
await page.click('.line .qty button:last-child');
await page.waitForTimeout(120);
console.log('cart rows (120ms after +):', JSON.stringify(await rows()));
await page.waitForTimeout(3500);
console.log('cart rows (after server):', JSON.stringify(await rows()));
await page.screenshot({ path: '/downloads/live-cart-above.png' });

// at-threshold case with the bowl
const ctx2 = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const p2 = await ctx2.newPage();
await p2.goto(base + '/shop/bahr-bowl', { waitUntil: 'networkidle' });
await p2.click('.buy-row .btn--ink');
await p2.waitForTimeout(600);
await p2.click('a[href="/cart"]');
await p2.waitForTimeout(1500);
const r2 = async () => (await p2.locator('.summary__row').allTextContents()).map(r => r.replace(/\s+/g, ' ').trim());
console.log('bowl x1:', JSON.stringify(await r2()));
await p2.click('.line .qty button:last-child');
await p2.waitForTimeout(120);
console.log('bowl x2 (120ms):', JSON.stringify(await r2()));
await p2.waitForTimeout(3500);
console.log('bowl x2 (after server):', JSON.stringify(await r2()));
console.log('page errors:', errs.length ? errs.join(' | ') : 'none');
await browser.close();
