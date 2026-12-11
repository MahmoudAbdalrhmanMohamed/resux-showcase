import { chromium } from "playwright-core";
const BASE = process.env.BASE;
const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 1000 } });
await ctx.addCookies([{ name: "nun-session", value: "demo@nun.studio", url: BASE }]);
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message.slice(0, 200)));
await page.addInitScript(() => {
  if (!localStorage.getItem("nun-cart-v1")) {
    localStorage.setItem("nun-cart-v1", JSON.stringify([{ slug: "giza-vase", qty: 1, finish: "Ochre" }]));
  }
});
let checkoutResponse = null;
page.on("response", async (response) => {
  if (response.url().includes("/api/checkout")) {
    try { checkoutResponse = { status: response.status(), body: await response.json() }; } catch { checkoutResponse = { status: response.status(), body: null }; }
  }
});
await page.goto(`${BASE}/checkout`, { waitUntil: "networkidle" });

const picker = page.locator("#delivery-date-picker");
await picker.waitFor({ state: "visible", timeout: 15000 });
const minAttr = await picker.getAttribute("min");
const maxAttr = await picker.getAttribute("max");
const before = {
  pickerTag: await picker.evaluate((el) => `${el.tagName.toLowerCase()} type=${el.getAttribute("type")}`),
  hidden: await page.locator("#delivery-date").inputValue(),
  min: minAttr,
  max: maxAttr,
};

const target = new Date();
target.setUTCDate(target.getUTCDate() + 7);
const chosen = target.toISOString().slice(0, 10);
await picker.fill(chosen);
await picker.dispatchEvent("input");
await picker.dispatchEvent("change");
await page.waitForTimeout(400);
const afterPick = {
  hidden: await page.locator("#delivery-date").inputValue(),
  note: (await page.locator(".delivery-date .form-note").innerText()).trim(),
};

await page.fill("#name", "Nour Abdelrahman");
await page.fill("#email", "demo@nun.studio");
await page.fill("#phone", "+20 100 123 4567");
await page.selectOption("#city", "Cairo");
await page.fill("#address", "14 Sharia Brazil, Zamalek, floor 3");
await page.click('button[type="submit"]');
await page.waitForURL(/\/order\//, { timeout: 20000 }).catch(() => {});
await page.waitForTimeout(800);
const confirmation = {
  url: page.url().replace(BASE, ""),
  bodyText: (await page.locator("body").innerText()).replace(/\s+/g, " ").trim().slice(0, 220),
  placedLine: (await page.locator("body").innerText()).replace(/\s+/g, " ").match(/Placed[^·]{0,80}(·[^·]{0,60}){0,3}/)?.[0] ?? null,
  askedLine: (await page.locator("body").innerText()).replace(/\s+/g, " ").match(/You asked for[^.]{0,40}/)?.[0] ?? null,
  mentionsChosenDate: (await page.locator("body").innerText()).includes(chosen),
};
await page.screenshot({ path: process.env.SHOT ?? "/tmp/delivery.png", fullPage: false });
console.log(JSON.stringify({ before, chosen, afterPick, checkoutResponse, confirmation, errors }, null, 2));
await browser.close();
