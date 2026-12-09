import { chromium } from 'playwright-core';
const base = 'https://nun-studio.vercel.app';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });

async function measure(mobile, throttle, label) {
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
  const menu = await page.evaluate(() => new Promise((resolve) => {
    const btn = document.querySelector('.menu-btn');
    if (!btn) return resolve(null);
    const start = performance.now();
    const mo = new MutationObserver(() => {
      if (document.querySelector('.mobile-nav')) {
        mo.disconnect();
        requestAnimationFrame(() => resolve(Math.round(performance.now() - start)));
      }
    });
    mo.observe(document.body, { childList: true, subtree: true });
    btn.click();
    setTimeout(() => resolve(-1), 5000);
  }));
  console.log(`${label}: menu open (in-page click -> next frame with menu) ${menu}ms`);
  await ctx.close();
}

for (let i = 0; i < 3; i++) await measure(true, false, 'mobile unthrottled #' + (i + 1));
for (let i = 0; i < 3; i++) await measure(true, true, 'mobile 3G+4xCPU #' + (i + 1));
await browser.close();
