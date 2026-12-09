import { launch, context, baseUrl } from './lib.mjs';
const base = baseUrl('http://127.0.0.1:3999');
const browser = await launch();
const page = await (await context(browser, { width: 900, height: 1200 })).newPage();
await page.goto(base + '/lab/checkout', { waitUntil: 'networkidle' });
await page.waitForTimeout(600);
console.log(await page.evaluate(() => {
  const el = document.querySelector('.island-switch');
  return el ? el.outerHTML.slice(0, 400) : 'missing';
}));
await browser.close();
