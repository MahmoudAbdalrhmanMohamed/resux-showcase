const { chromium } = await import('/home/sandbox/showcase/node_modules/playwright-core/index.mjs');
const base = 'http://127.0.0.1:3999';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', e => errors.push('pageerror ' + e.message));
page.on('console', m => { if (m.type() === 'error') errors.push('console ' + m.text()); });
let fails = 0;
const ok = (cond, label, extra='') => { console.log((cond?'ok   ':'FAIL ')+label+(cond?'':'  '+extra)); if(!cond) fails++; };
const txt = async s => ((await page.textContent(s).catch(()=>null)) ?? '').replace(/\s+/g,' ').trim();

// 1. quick add from home
await page.goto(base + '/', { waitUntil: 'networkidle' });
await page.locator('.card__add').first().click();
await page.waitForTimeout(500);
ok((await txt('.cart-link__count')) === '1', 'home quick add updates header count', await txt('.cart-link__count'));

// 2. client navigation to cart
await page.click('a[href="/cart"]');
await page.waitForTimeout(1200);
ok(page.url().endsWith('/cart'), 'client navigation to cart', page.url());
ok((await page.locator('.line').count()) === 1, 'cart shows one line', String(await page.locator('.line').count()));
const subtotal = (await page.locator(".summary__row").first().textContent()) || "";
ok(/1,850/.test(subtotal), 'subtotal is the vase price', subtotal);

// 3. qty stepper reprices on the server
await page.locator('.line .qty button').last().click();
await page.waitForTimeout(3500);
const total = await txt('.summary__row--total strong');
ok(/3,700/.test(total), 'qty 2 reprices total to 3,700', total);

// 4. promo code
await page.fill('input[aria-label="Promo code"]', 'SLOW10');
await page.click('.promo-row .btn');
await page.waitForTimeout(2200);
const totalAfter = await txt('.summary__row--total strong');
ok(/3,330/.test(totalAfter), 'promo SLOW10 takes 10% off', totalAfter);

// 5. checkout flow
await page.click('a[href="/checkout"]');
await page.waitForTimeout(1200);
ok(page.url().endsWith('/checkout'), 'reached checkout', page.url());
await page.click('button[type="submit"].btn--ink');   // submit empty to see validation
await page.waitForTimeout(700);
ok((await page.locator('.field__error').count()) > 0, 'empty submit shows field errors');
await page.fill('#name', 'Yasmine Hassan');
await page.fill('#email', 'yasmine@example.com');
await page.fill('#phone', '+20 100 111 2233');
await page.fill('#address', '12 Sharia 26 July, Zamalek, floor 2');
await page.selectOption('#city', 'Giza');
await page.waitForTimeout(600);
await page.click('button[type="submit"].btn--ink');
await page.waitForTimeout(1800);
ok(/\/order\/NUN-/.test(page.url()), 'order placed and routed to the order page', page.url());
const orderId = page.url().split('/order/')[1].split('?')[0];
ok((await txt('.order-head h1')).length > 0, 'order page renders a heading');
ok((await txt('.summary__row--total strong')).includes('EGP'), 'order shows a total');

// 6. order is findable from the account page
await page.goto(base + '/account', { waitUntil: 'networkidle' });
await page.fill('input[aria-label="Email you ordered with"]', 'yasmine@example.com');
await page.click('.promo-row .btn');
await page.waitForTimeout(2000);
ok((await page.locator('.order-card').count()) === 1, 'account finds the new order', String(await page.locator('.order-card').count()));
ok((await page.textContent('.order-card')).includes(orderId), 'the order id matches', orderId);

// 7. seeded demo orders
await page.goto(base + '/account', { waitUntil: 'networkidle' });
await page.fill('input[aria-label="Email you ordered with"]', 'demo@nun.studio');
await page.click('.promo-row .btn');
await page.waitForTimeout(2000);
ok((await page.locator('.order-card').count()) === 2, 'demo account shows two seeded orders', String(await page.locator('.order-card').count()));

// 8. shop filters refetch in the browser
await page.goto(base + '/shop', { waitUntil: 'networkidle' });
const all = await page.locator('.card').count();
ok(all === 10, 'shop lists all ten objects', String(all));
await page.click('.chips .chip:has-text("Ceramics")');
await page.waitForTimeout(2200);
const ceramics = await page.locator('.card').count();
ok(ceramics === 3, 'category filter narrows to ceramics', String(ceramics));
await page.click('.sortmenu summary');
await page.waitForTimeout(200);
await page.click('.sortmenu a:has-text("Price, low to high")');
await page.waitForTimeout(2200);
const firstPrice = await txt('.card__price');
ok(/1,250/.test(firstPrice), 'sort low to high puts the bowl first', firstPrice);
await page.click('.chip:has-text("Clear filters")');
await page.waitForTimeout(2200);
ok((await page.locator('.card').count()) === 10, 'clear filters restores ten', String(await page.locator('.card').count()));

// 9. product page finish + add
await page.goto(base + '/shop/giza-vase', { waitUntil: 'networkidle' });
await page.click('.swatch:has-text("Ink")');
await page.locator('.buy-row .qty button').last().click();
await page.click('.buy-row .btn--ink');
await page.waitForTimeout(600);
await page.click('a[href="/cart"]');
await page.waitForTimeout(1200);
const lines = await page.locator('.line').count();
ok(lines === 1, 'cart holds the line just added after the order cleared it', String(lines));

// 10. 404
const res = await page.goto(base + '/nope');
ok(res.status() === 404, 'unknown route is 404', String(res.status()));
ok((await txt('h1')).length > 0, '404 page renders its own heading');

await browser.close();
console.log(errors.length ? 'ERRORS:\n' + errors.join('\n') : 'no console errors');
console.log(fails === 0 ? 'ALL PASS' : fails + ' FAILURES');
