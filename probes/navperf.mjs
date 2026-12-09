import { chromium } from 'playwright-core';
const base = 'https://nun-studio.vercel.app';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });

async function open(mobile, throttle) {
  const ctx = await browser.newContext(mobile
    ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 }
    : { viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  if (throttle) {
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6 * 1024 * 1024 / 8, uploadThroughput: 750 * 1024 / 8 });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  }
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(700);
  await page.evaluate(() => {
    window.__lt = []; window.__reqs = [];
    new PerformanceObserver(l => l.getEntries().forEach(e => window.__lt.push(Math.round(e.duration)))).observe({ type: 'longtask' });
  });
  page.on('request', r => { if (['script', 'fetch', 'document'].includes(r.resourceType())) page.evaluate(u => window.__reqs.push(u.replace(location.origin, '')), r.url()).catch(() => {}); });
  return { ctx, page };
}

for (let i = 0; i < 3; i++) {
  const { ctx, page } = await open(false, false);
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
  const { ctx, page } = await open(true, true);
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
