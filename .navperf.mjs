const { chromium } = await import('playwright-core');
const base = 'https://nun-studio.vercel.app';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
async function run(label, mobile, throttle) {
  const ctx = await browser.newContext(mobile ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 } : { viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  if (throttle) {
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6 * 1024 * 1024 / 8, uploadThroughput: 750 * 1024 / 8 });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  }
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(600);
  await page.evaluate(() => {
    window.__lt = []; window.__reqs = [];
    new PerformanceObserver(l => l.getEntries().forEach(e => window.__lt.push(Math.round(e.duration)))).observe({ type: 'longtask', buffered: false });
  });
  page.on('request', r => { if (r.resourceType() === 'script' || r.resourceType() === 'fetch') page.evaluate(u => window.__reqs.push(u), r.url()).catch(()=>{}); });
  // nav click
  const t0 = Date.now();
  await page.click('.nav a[href="/shop"]');
  await page.waitForFunction(() => location.pathname === '/shop', null, { timeout: 15000, polling: 10 });
  const tUrl = Date.now() - t0;
  await page.waitForSelector('h1', { timeout: 15000 });
  const tH1 = Date.now() - t0;
  const navReqs = await page.evaluate(() => window.__reqs.slice());
  const navLong = await page.evaluate(() => window.__lt.slice());
  // menu open
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  const btn = await page.locator('.menu-btn').boundingBox();
  const m0 = Date.now();
  await page.click('.menu-btn');
  await page.waitForSelector('.mobile-nav', { state: 'visible', timeout: 15000 });
  const tMenu = Date.now() - m0;
  console.log(`${label}: nav click->url ${tUrl}ms, click->h1 ${tH1}ms, menu open ${tMenu}ms | longtasks after click: ${JSON.stringify(navLong)} | requests during nav: ${navReqs.length}`);
  await ctx.close();
}
for (let i = 0; i < 2; i++) await run('desktop ' + (i+1), false, false);
for (let i = 0; i < 2; i++) await run('mobile 3G/4x ' + (i+1), true, true);
await browser.close();
