import { chromium } from 'playwright-core';
const base = process.env.BASE || 'https://nun-studio.vercel.app';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const paths = (process.env.PATHS || '/').split(',');
for (const path of paths) {
const values = [];
for (let i = 0; i < 5; i++) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(base + path, { waitUntil: 'load' });
  const lcp = await page.evaluate(() => new Promise((resolve) => {
    let v = 0;
    new PerformanceObserver((l) => { for (const e of l.getEntries()) v = Math.round(e.startTime); }).observe({ type: 'largest-contentful-paint', buffered: true });
    setTimeout(() => resolve(v), 2500);
  }));
  values.push(lcp);
  await ctx.close();
}
values.sort((a, b) => a - b);
console.log('LCP ' + path + ' (ms), 5 cold contexts:', JSON.stringify(values), 'median', values[2]);
}
await browser.close();
