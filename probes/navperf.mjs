import { launch, baseUrl, freshPage } from './lib.mjs';
const base = baseUrl('https://nun-studio.vercel.app');
const browser = await launch();

for (let i = 0; i < 3; i++) {
  const { ctx, page } = await freshPage(browser, { base, instrument: true });
  const t0 = Date.now();
  await page.click('.nav a[href="/shop"]');
  await page.waitForFunction(() => location.pathname === '/shop', null, { timeout: 20000, polling: 10 });
  const tUrl = Date.now() - t0;
  await page.waitForSelector('.grid > *', { timeout: 20000 });
  const tGrid = Date.now() - t0;
  console.log(`desktop unthrottled #${i + 1}: click->url ${tUrl}ms, click->grid ${tGrid}ms | longtasks ${JSON.stringify(await page.evaluate(() => window.__lt))} | requests ${JSON.stringify(await page.evaluate(() => window.__reqs))}`);
  await ctx.close();
}

for (let i = 0; i < 3; i++) {
  const { ctx, page } = await freshPage(browser, { base, mobile: true, throttle: true, instrument: true });
  const m0 = Date.now();
  await page.click('.menu-btn');
  await page.waitForSelector('.mobile-nav', { state: 'visible', timeout: 20000 });
  const tMenu = Date.now() - m0;
  const ltMenu = await page.evaluate(() => window.__lt.slice());
  await page.evaluate(() => { window.__lt = []; window.__reqs = []; });
  const t0 = Date.now();
  await page.click('.mobile-nav a[href="/shop"]');
  await page.waitForFunction(() => location.pathname === '/shop', null, { timeout: 20000, polling: 10 });
  const tUrl = Date.now() - t0;
  await page.waitForSelector('.grid > *', { timeout: 20000 });
  const tGrid = Date.now() - t0;
  console.log(`mobile 3G+4xCPU #${i + 1}: menu open ${tMenu}ms | click->url ${tUrl}ms, click->grid ${tGrid}ms | longtasks(menu) ${JSON.stringify(ltMenu)} | requests ${JSON.stringify(await page.evaluate(() => window.__reqs))}`);
  await ctx.close();
}
await browser.close();
