// LCP with its method stated, because a number without one is not evidence.
// Method: Chrome headless, a fresh browser context per sample (cold cache, no
// shared connection pool), viewport 1280x900, no CPU or network throttling, page
// loaded with waitUntil 'load' against a local production build served by node.
// LCP is sampled 2,500 ms after load with a buffered observer, so a late candidate
// is visible rather than hidden. That is deliberately later than a first-paint
// sample, which is why these numbers sit above a sample taken at load; the same
// method on two builds is what makes the comparison meaningful. The LCP element is
// printed so a number can be traced to an image or a block.
import { launch, context, baseUrl, lcpOf } from './lib.mjs';

const base = baseUrl('http://127.0.0.1:3999');
const browser = await launch();
const paths = (process.env.PATHS || '/').split(',');
const samples = Number(process.env.SAMPLES || 5);

for (const path of paths) {
  const settled = [];
  const elements = [];
  for (let i = 0; i < samples; i++) {
    const ctx = await context(browser, { width: 1280, height: 900 });
    const page = await ctx.newPage();
    if (process.env.THROTTLE === '3g') {
      const client = await ctx.newCDPSession(page);
      await client.send('Network.enable');
      await client.send('Network.emulateNetworkConditions', {
        offline: false,
        latency: 150,
        downloadThroughput: Math.round((1.6 * 1024 * 1024) / 8),
        uploadThroughput: Math.round((750 * 1024) / 8)
      });
    }
    await page.goto(base + path, { waitUntil: 'load' });
    settled.push(await lcpOf(page));
    elements.push(
      await page.evaluate(() => {
        const entries = performance.getEntriesByType('largest-contentful-paint');
        const last = entries[entries.length - 1];
        const el = last && last.element;
        if (!el) return 'none';
        const tag = el.tagName.toLowerCase();
        const src = el.getAttribute && (el.getAttribute('src') || el.getAttribute('loading') || '');
        return tag + (src ? '[' + src + ']' : '') + (el.className ? '.' + String(el.className).split(' ')[0] : '');
      })
    );
    await ctx.close();
  }
  const median = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];
  console.log(`${path}: LCP median ${median(settled)} ms ${JSON.stringify(settled)} | element ${elements[0]}`);
}
await browser.close();
