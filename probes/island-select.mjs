import { chromium } from 'playwright-core';
const base = process.env.BASE || 'http://127.0.0.1:3999';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const page = await (await browser.newContext({ viewport: { width: 1280, height: 1000 } })).newPage();
await page.goto(base + '/lab/checkout', { waitUntil: 'networkidle' });
await page.waitForTimeout(500);
const html = await page.evaluate(() => {
  const root = document.querySelector('#island-city');
  return root ? root.outerHTML.slice(0, 700) : 'no #island-city';
});
console.log('select markup:', html);
await page.fill('#island-name', 'Yasmine Hassan');
await page.fill('#island-email', 'yasmine@example.com');
await page.fill('#island-phone', '+20 100 111 2233');
await page.selectOption('#island-city', 'Cairo');
await page.waitForTimeout(200);
const listHtml = await page.evaluate(() => {
  const opts = Array.from(document.querySelectorAll('[role="option"], li'));
  return opts.slice(0, 6).map(o => o.tagName + ':' + (o.textContent || '').trim().slice(0, 20));
});
console.log('option-ish nodes:', JSON.stringify(listHtml));
const cairo = page.locator('[role="option"]', { hasText: 'Cairo' }).first();
if (await cairo.count()) { await cairo.click(); console.log('clicked role=option Cairo'); }
await page.waitForTimeout(300);
const t1 = Date.now();
await page.locator('button', { hasText: 'Continue to payment' }).click();
const ok = await page.waitForFunction(() => /Delivery quoted/.test(document.body.innerText), null, { polling: 10, timeout: 8000 }).then(() => true).catch(() => false);
console.log('valid submit -> success alert:', ok ? (Date.now() - t1) + ' ms' : 'did not appear');
await page.screenshot({ path: '/downloads/lab-checkout-filled.png' });
await browser.close();
