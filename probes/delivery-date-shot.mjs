import { chromium } from "playwright-core";
const BASE = process.env.BASE;
const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 1100 } });
const page = await ctx.newPage();
const steps = [];
// 1. Fill the cart the way the store does, then load checkout with it.
await page.addInitScript(() => {
  localStorage.setItem("nun-cart-v1", JSON.stringify([
    { slug: "giza-vase", qty: 1, finish: "Ochre" },
    { slug: "nile-cushion", qty: 2, finish: "Cream / indigo" },
  ]));
});
await page.goto(`${BASE}/checkout`, { waitUntil: "networkidle" });
steps.push("loaded /checkout with two items in localStorage");
// 2. Wait for the island's picker, which only exists once the island mounts.
await page.locator("#delivery-date-picker").waitFor({ state: "visible", timeout: 15000 });
steps.push("waited for #delivery-date-picker to be visible");
// 3. Choose a date.
const target = new Date();
target.setUTCDate(target.getUTCDate() + 9);
const chosen = target.toISOString().slice(0, 10);
await page.locator("#delivery-date-picker").fill(chosen);
await page.locator("#delivery-date-picker").dispatchEvent("change");
await page.waitForTimeout(400);
steps.push(`filled the picker with ${chosen} and dispatched change`);
// 4. Measure the DOM on this same load.
const dom = await page.evaluate(() => {
  const island = document.querySelector('[data-rx-vue-island="DeliveryDate"]');
  const picker = document.querySelector("#delivery-date-picker");
  const hidden = document.querySelector("#delivery-date");
  const step = [...document.querySelectorAll("section.step")][0];
  return {
    url: location.pathname,
    cartCount: document.querySelector("#nun-cart-count")?.textContent?.trim() ?? null,
    stepHeading: step?.querySelector("h2")?.textContent?.trim() ?? null,
    islandContainer: island ? island.outerHTML.replace(/\s+/g, " ").slice(0, 260) : null,
    pickerTag: picker ? `${picker.tagName.toLowerCase()} type=${picker.getAttribute("type")} id=${picker.getAttribute("id")}` : null,
    pickerMin: picker?.getAttribute("min") ?? null,
    pickerMax: picker?.getAttribute("max") ?? null,
    pickerValue: picker?.value ?? null,
    hiddenName: hidden?.getAttribute("name") ?? null,
    hiddenForm: hidden?.getAttribute("form") ?? null,
    hiddenValue: hidden?.value ?? null,
    note: document.querySelector(".delivery-date .form-note")?.textContent?.trim() ?? null,
    formPresent: Boolean(document.querySelector("#checkout-form")),
    formItems: [...document.querySelectorAll("#checkout-form .line, #checkout-form .summary__row")].length,
  };
});
await page.screenshot({ path: process.env.SHOT ?? "/tmp/delivery-step.png", fullPage: false });
steps.push("screenshot taken on the same load, before any submit");
console.log(JSON.stringify({ steps, dom }, null, 2));
await browser.close();
