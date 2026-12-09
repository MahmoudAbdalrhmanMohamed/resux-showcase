// The plain confirmation: order rendered server-side, code checked by the server.
import { runFlow } from './run-flow.mjs';

await runFlow({
  name: '/lab/confirm-plain',
  path: '/lab/confirm-plain',
  height: 1100,
  steps: [
    { label: 'scripts', timed: false, run: ({ scripts }) => `${scripts().kb} KB` },
    { label: 'order rows', timed: false, run: async ({ page }) => String(await page.locator('.plain-table tr').count()) },
    {
      label: 'code submit -> accepted painted',
      run: async ({ page, base }) => {
        await page.fill('#code', '9B2RM');
        await page.locator('form.plain-form button').click();
        await page.waitForFunction(() => /Code accepted/.test(document.body.innerText), null, { polling: 10 });
        await page.screenshot({ path: '/downloads/lab-confirm-plain.png' });
        return 'url: ' + page.url().replace(base, '');
      }
    },
    {
      label: 'wrong code -> alert',
      timed: false,
      run: async ({ page, base }) => {
        await page.goto(base + '/lab/confirm-plain?code=WRONG', { waitUntil: 'domcontentloaded' });
        return String(/did not match/.test(await page.textContent('body')));
      }
    }
  ]
});
