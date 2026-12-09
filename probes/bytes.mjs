import { chromium } from 'playwright-core';
const base = process.env.BASE || 'http://127.0.0.1:3999';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const paths = ['/shop', '/lab/checkout', '/lab/checkout-plain', '/lab/confirm-plain', '/lab/filters-plain', '/lab/order'];
for (const p of paths) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  let js = 0, n = 0;
  page.on('response', async (r) => {
    if (r.request().resourceType() !== 'script') return;
    const len = Number(r.headers()['content-length'] || 0);
    let size = len; if (!size) { try { size = (await r.body()).length; } catch {} }
    js += size; n++;
  });
  await page.goto(base + p, { waitUntil: 'networkidle' });
  await page.waitForTimeout(300);
  const html = await page.evaluate(() => document.documentElement.outerHTML.length);
  console.log(`${p}: scripts ${n}, ${(js / 1024).toFixed(1)} KB | dom html ${html} B`);
  await ctx.close();
}
await browser.close();
