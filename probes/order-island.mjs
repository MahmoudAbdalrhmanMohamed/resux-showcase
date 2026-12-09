// The order sheet island: tabs, dialog, dropdown, popover, verification code.
import { runFlow } from './run-flow.mjs';

await runFlow({
  name: '/lab/order',
  path: '/lab/order',
  height: 1100,
  settle: 600,
  steps: [
    { label: 'scripts', timed: false, run: ({ scripts }) => `${scripts().kb} KB` },
    { label: 'rendered', timed: false, run: async ({ page }) => `${await page.locator('.sheet-tabs button').count()} tabs, ${await page.locator('.confirm-items li').count()} rows, badge ${await page.locator('.island-badge').count()}, avatar ${await page.locator('.sheet-avatar').count()}` },
    { label: 'icon span', timed: false, run: async ({ page }) => (await page.locator('.sheet-actions button span').first().evaluate((n) => n.outerHTML)).slice(0, 80) },
    {
      label: 'tab switch -> delivery panel',
      run: async ({ page }) => {
        await page.locator('.sheet-tabs button', { hasText: 'Delivery' }).click();
        await page.waitForFunction(() => /Delivery code for the courier/.test(document.body.innerText), null, { polling: 10 });
        return 'kbd: ' + (await page.locator('.sheet-kbd').textContent()).trim();
      }
    },
    {
      label: 'dialog open',
      run: async ({ page }) => {
        await page.locator('.sheet-actions button', { hasText: 'Open the dialog' }).click();
        await page.waitForSelector('.confirm-modal', { state: 'visible', polling: 10 });
        return 'visible';
      }
    },
    {
      label: 'dialog close',
      timed: false,
      run: async ({ page }) => {
        await page.locator('.confirm-modal button', { hasText: 'Close' }).click();
        await page.waitForTimeout(150);
        return 'closed';
      }
    },
    {
      label: 'dropdown open',
      run: async ({ page }) => {
        await page.locator('.sheet-actions button', { hasText: 'More' }).click();
        await page.waitForFunction(() => /Track the parcel/.test(document.body.innerText), null, { polling: 10 });
        return 'items: ' + (await page.locator('.sheet-menu li').count());
      }
    },
    {
      label: 'popover open',
      run: async ({ page }) => {
        await page.locator('.sheet-actions button', { hasText: 'How codes work' }).click();
        await page.waitForFunction(() => /No code, no box/.test(document.body.innerText), null, { polling: 10 });
        return 'visible';
      }
    },
    {
      label: 'panels closed',
      timed: false,
      run: async ({ page }) => {
        await page.mouse.click(640, 900);
        await page.waitForTimeout(150);
        return 'closed';
      }
    },
    {
      label: 'code typed',
      timed: false,
      run: async ({ page }) => {
        await page.locator('.confirm-code').click({ position: { x: 20, y: 20 } });
        await page.keyboard.type('912345', { delay: 20 });
        await page.waitForTimeout(200);
        return 'six digits in';
      }
    },
    {
      label: 'code check -> alert',
      run: async ({ page }) => {
        await page.locator('.confirm-acc button', { hasText: 'Check the code' }).click();
        await page.waitForFunction(() => /Code accepted|did not match/.test(document.body.innerText), null, { polling: 10 });
        await page.screenshot({ path: '/downloads/lab-order-island.png' });
        return /Code accepted/.test(await page.textContent('body')) ? 'accepted' : 'rejected';
      }
    }
  ]
});
