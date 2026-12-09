// How long the mobile menu takes to appear, measured inside the page so the click and
// the next painted frame with the menu are both on the page's own clock.
import { launch, baseUrl, freshPage } from './lib.mjs';

const base = baseUrl('https://nun-studio.vercel.app');
const browser = await launch();

async function measure(mobile, throttle, label) {
  const { ctx, page } = await freshPage(browser, { base, mobile, throttle });
  const menu = await page.evaluate(
    () =>
      new Promise((resolve) => {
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
      })
  );
  console.log(`${label}: menu open (in-page click -> next frame with menu) ${menu}ms`);
  await ctx.close();
}

for (let i = 0; i < 3; i++) await measure(true, false, 'mobile unthrottled #' + (i + 1));
for (let i = 0; i < 3; i++) await measure(true, true, 'mobile 3G+4xCPU #' + (i + 1));
await browser.close();
