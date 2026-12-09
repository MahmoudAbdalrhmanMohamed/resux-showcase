import { chromium } from 'playwright-core';
const base = process.env.BASE || 'http://127.0.0.1:3999';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const page = await (await browser.newContext({ viewport: { width: 900, height: 1200 } })).newPage();
await page.goto(base + '/lab/checkout', { waitUntil: 'networkidle' });
await page.waitForTimeout(600);
console.log(await page.evaluate(() => {
  const el = document.querySelector('.island-switch');
  return el ? el.outerHTML.slice(0, 400) : 'missing';
}));
await browser.close();
