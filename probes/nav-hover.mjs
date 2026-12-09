import { chromium } from 'playwright-core';
const base = process.env.BASE || 'https://nun-studio.vercel.app';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });

async function measure(label, mobile, throttle, hoverMs) {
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
  const sel = mobile ? '.mobile-nav a[href="/shop"]' : '.nav a[href="/shop"]';
  if (mobile) { await page.click('.menu-btn'); await page.waitForSelector('.mobile-nav', { state: 'visible' }); }
  if (hoverMs > 0) {
    await page.hover(sel);
    await page.waitForTimeout(hoverMs);
  }
  const t = await page.evaluate((selector) => new Promise((resolve) => {
    const el = document.querySelector(selector);
    const start = performance.now();
    let frames = 0;
    const tick = () => {
      frames += 1;
      const grid = document.querySelector('.grid > *');
      if (location.pathname === '/shop' && grid) return resolve({ ms: Math.round(performance.now() - start), frames });
      if (performance.now() - start > 5000) return resolve({ ms: -1, frames });
      requestAnimationFrame(tick);
    };
    el.click();
    requestAnimationFrame(tick);
  }), sel);
  console.log(`${label}: click -> shop grid painted ${t.ms}ms (${t.frames} frames)`);
  await ctx.close();
}

for (let i = 0; i < 3; i++) await measure('desktop, click straight away #' + (i + 1), false, false, 0);
for (let i = 0; i < 3; i++) await measure('desktop, hover 300ms first #' + (i + 1), false, false, 300);
for (let i = 0; i < 3; i++) await measure('mobile 3G+4x, click straight away #' + (i + 1), true, true, 0);
for (let i = 0; i < 3; i++) await measure('mobile 3G+4x, hover 300ms first #' + (i + 1), true, true, 300);
await browser.close();
