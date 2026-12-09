import { chromium } from 'playwright-core';
const base = process.env.BASE || 'http://127.0.0.1:3999';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 1100 } });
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
await page.goto(base + '/lab/confirm-plain', { waitUntil: 'networkidle' });
await page.waitForTimeout(400);
console.log('/lab/confirm-plain scripts:', (js / 1024).toFixed(1), 'KB | order rows:', await page.locator('.plain-table tr').count(), '| server-rendered items:', /Giza Vase/.test(await page.textContent('body')));
await page.fill('#code', '9B2RM');
const t0 = Date.now();
await Promise.all([page.waitForNavigation({ waitUntil: 'domcontentloaded' }), page.locator('form.plain-form button').click()]);
await page.waitForFunction(() => /Code accepted/.test(document.body.innerText), null, { polling: 10 });
console.log('code submit -> accepted painted:', Date.now() - t0, 'ms | url:', page.url().replace(base, ''));
await page.screenshot({ path: '/downloads/lab-confirm-plain.png' });
await page.goto(base + '/lab/confirm-plain?code=WRONG', { waitUntil: 'domcontentloaded' });
console.log('wrong code -> alert:', /did not match/.test(await page.textContent('body')));
console.log('page errors:', errs.length ? errs.join(' | ') : 'none');
await browser.close();
