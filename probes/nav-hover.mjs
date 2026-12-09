// Click -> shop grid painted, with and without hovering the link first. The hover
// case is what a real shopper does, and it is where prefetch would pay off.
import { launch, baseUrl, freshPage } from './lib.mjs';

const base = baseUrl('https://nun-studio.vercel.app');
const browser = await launch();

async function measure(label, mobile, throttle, hoverMs) {
  const { ctx, page } = await freshPage(browser, { base, mobile, throttle });
  const selector = mobile ? '.mobile-nav a[href="/shop"]' : '.nav a[href="/shop"]';
  if (mobile) {
    await page.click('.menu-btn');
    await page.waitForSelector('.mobile-nav', { state: 'visible' });
  }
  if (hoverMs > 0) {
    await page.hover(selector);
    await page.waitForTimeout(hoverMs);
  }
  const t = await page.evaluate(
    (sel) =>
      new Promise((resolve) => {
        const el = document.querySelector(sel);
        const start = performance.now();
        let frames = 0;
        const tick = () => {
          frames += 1;
          if (location.pathname === '/shop' && document.querySelector('.grid > *')) return resolve({ ms: Math.round(performance.now() - start), frames });
          if (performance.now() - start > 5000) return resolve({ ms: -1, frames });
          requestAnimationFrame(tick);
        };
        el.click();
        requestAnimationFrame(tick);
      }),
    selector
  );
  console.log(`${label}: click -> shop grid painted ${t.ms}ms (${t.frames} frames)`);
  await ctx.close();
}

for (let i = 0; i < 3; i++) await measure('desktop, click straight away #' + (i + 1), false, false, 0);
for (let i = 0; i < 3; i++) await measure('desktop, hover 300ms first #' + (i + 1), false, false, 300);
for (let i = 0; i < 3; i++) await measure('mobile 3G+4x, click straight away #' + (i + 1), true, true, 0);
for (let i = 0; i < 3; i++) await measure('mobile 3G+4x, hover 300ms first #' + (i + 1), true, true, 300);
await browser.close();
