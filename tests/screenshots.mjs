const { chromium } = await import('/home/sandbox/showcase/node_modules/playwright-core/index.mjs');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox','--font-render-hinting=none'] });
const shots = [
  ['home-desktop', '/', 1440, 900, false],
  ['home-mobile', '/', 390, 844, true],
  ['shop-desktop', '/shop', 1440, 900, false],
  ['shop-mobile', '/shop', 390, 844, true],
  ['pdp-desktop', '/shop/giza-vase', 1440, 900, false],
  ['pdp-mobile', '/shop/giza-vase', 390, 844, true],
  ['cart-desktop', '/cart', 1440, 900, false],
  ['checkout-desktop', '/checkout', 1440, 900, false],
  ['journal-desktop', '/journal', 1440, 900, false],
  ['studio-desktop', '/studio', 1440, 900, false],
];
const errors = [];
for (const [name, path, w, h, mobile] of shots) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: mobile ? 2 : 1, isMobile: mobile, hasTouch: mobile });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push(name + ' pageerror ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(name + ' console ' + m.text()); });
  await page.goto('http://127.0.0.1:3999' + path, { waitUntil: 'networkidle' });
  await page.evaluate(async () => {
    const step = window.innerHeight * 0.8;
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise(r => setTimeout(r, 120));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(600);
  await page.screenshot({ path: '/downloads/shot-' + name + '.png', fullPage: !mobile });
  await ctx.close();
}
await browser.close();
console.log(errors.length ? errors.join('\n') : 'no console errors');
