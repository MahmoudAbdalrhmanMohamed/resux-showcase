// The plain checkout flow: native form, server-side validation, no island.
import { runFlow } from './run-flow.mjs';

await runFlow({
  name: '/lab/checkout-plain',
  path: '/lab/checkout-plain',
  steps: [
    { label: 'scripts', timed: false, run: ({ scripts }) => `${scripts().kb} KB` },
    {
      label: 'empty submit -> error list painted',
      run: async ({ page }) => {
        await page.locator('form.plain-form button').first().click();
        await page.waitForFunction(() => /Before we send it/.test(document.body.innerText), null, { polling: 10 });
        return 'errors: ' + (await page.locator('.notice--error li').count());
      }
    },
    {
      label: 'valid submit -> confirmation painted',
      run: async ({ page, base }) => {
        await page.fill('#plain-name', 'Yasmine Hassan');
        await page.fill('#plain-email', 'yasmine@example.com');
        await page.fill('#plain-phone', '+20 100 111 2233');
        await page.selectOption('#plain-city', 'Cairo');
        await page.locator('form.plain-form button').first().click();
        await page.waitForFunction(() => /Delivery quoted/.test(document.body.innerText), null, { polling: 10 });
        return 'url: ' + page.url().replace(base, '');
      }
    },
    { label: 'screenshot', timed: false, run: async ({ page }) => { await page.screenshot({ path: '/downloads/lab-checkout-plain.png' }); return 'saved'; } }
  ]
});
