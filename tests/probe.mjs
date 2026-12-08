const { chromium } = await import('/home/sandbox/showcase/node_modules/playwright-core/index.mjs');
const base='http://127.0.0.1:3999';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox'] });
const page = await (await b.newContext()).newPage();
const errs=[]; page.on('pageerror', e=>errs.push(e.message));
// A: direct load, then click a filter chip
await page.goto(base+'/shop',{waitUntil:'networkidle'});
await page.click('.chips .chip:has-text("Ceramics")');
await page.waitForTimeout(2500);
console.log('A direct-load ceramics cards:', await page.locator('.card').count(), 'errors:', errs.length);
// B: client navigation from home, then click
errs.length=0;
await page.goto(base+'/',{waitUntil:'networkidle'});
await page.click('a[href="/shop"]');
await page.waitForTimeout(2000);
console.log('B url after nav:', page.url());
await page.click('.chips .chip:has-text("Lighting")');
await page.waitForTimeout(2500);
console.log('B after-nav lighting cards:', await page.locator('.card').count(), 'errors:', JSON.stringify(errs.slice(0,3)));
// C: qty stepper on a directly loaded cart
errs.length=0;
await page.goto(base+'/shop/giza-vase',{waitUntil:'networkidle'});
await page.click('.buy-row .btn--ink');
await page.waitForTimeout(500);
await page.goto(base+'/cart',{waitUntil:'networkidle'});
await page.waitForTimeout(1500);
const before = (await page.locator('.summary__row--total strong').textContent())||'';
await page.locator('.line .qty button').last().click();
await page.waitForTimeout(2500);
const after = (await page.locator('.summary__row--total strong').textContent())||'';
console.log('C total before/after plus:', before.trim(), '/', after.trim(), 'errors:', JSON.stringify(errs.slice(0,3)));
await b.close();
