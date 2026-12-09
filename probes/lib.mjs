// Shared probe plumbing: one browser launcher, one context factory, one LCP sampler.
// Every probe used to repeat these, which is exactly the duplication the review flagged.
import { chromium } from 'playwright-core';

export const baseUrl = (fallback = 'http://127.0.0.1:3999') => process.env.BASE || fallback;

export const launch = () =>
  chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome', args: ['--no-sandbox'] });

export const context = (browser, { width = 1280, height = 900, scale = 1 } = {}) =>
  browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale });

// Counts script responses for a page. Call the returned function after the page settles.
export function trackScripts(page) {
  let bytes = 0;
  let count = 0;
  page.on('response', async (r) => {
    if (r.request().resourceType() !== 'script') return;
    count++;
    const len = Number(r.headers()['content-length'] || 0);
    let size = len;
    if (!size) {
      try { size = (await r.body()).length; } catch { size = 0; }
    }
    bytes += size;
  });
  return () => ({ bytes, count, kb: (bytes / 1024).toFixed(1) });
}

// Largest contentful paint in ms, sampled after the page has loaded.
export function lcpOf(page) {
  return page.evaluate(
    () =>
      new Promise((resolve) => {
        let value = 0;
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) value = Math.round(entry.startTime);
        }).observe({ type: 'largest-contentful-paint', buffered: true });
        setTimeout(() => resolve(value), 2500);
      })
  );
}

// A fresh page for a navigation measurement: mobile or desktop viewport, optional
// Fast-3G network plus 4x CPU throttle, loaded to `path` and settled. The three
// navigation probes each used to repeat this block, which is how they drifted apart.
export async function freshPage(browser, { base, path = '/', mobile = false, throttle = false, settle = 700, instrument = false } = {}) {
  const ctx = await browser.newContext(
    mobile
      ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 }
      : { viewport: { width: 1280, height: 900 } }
  );
  const page = await ctx.newPage();
  if (throttle) {
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', {
      offline: false,
      latency: 150,
      downloadThroughput: (1.6 * 1024 * 1024) / 8,
      uploadThroughput: (750 * 1024) / 8
    });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  }
  await page.goto(base + path, { waitUntil: 'networkidle' });
  await page.waitForTimeout(settle);
  if (instrument) {
    await page.evaluate(() => {
      window.__lt = [];
      window.__reqs = [];
      new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__lt.push(Math.round(e.duration)))).observe({ type: 'longtask' });
    });
    page.on('request', (r) => {
      if (['script', 'fetch', 'document'].includes(r.resourceType())) {
        page.evaluate((u) => window.__reqs.push(u.replace(location.origin, '')), r.url()).catch(() => {});
      }
    });
  }
  return { ctx, page };
}
