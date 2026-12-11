import { chromium } from "playwright-core";
const BASE = process.env.BASE;
const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
await ctx.addCookies([{ name: "nun-session", value: "demo@nun.studio", url: BASE }]);
const page = await ctx.newPage();
const consoleLines = [];
page.on("console", (m) => consoleLines.push(m.text()));

// 1) The cart page with an empty cart: is the checkout link even offered?
await page.goto(`${BASE}/cart`, { waitUntil: "networkidle" });
const cart = {
  url: page.url().replace(BASE, ""),
  h1: (await page.locator("h1").first().textContent().catch(() => "")).trim().slice(0, 60),
  checkoutLinks: await page.locator('a[href="/checkout"]').count(),
  bodyText: (await page.locator("body").innerText()).replace(/\s+/g, " ").trim().slice(0, 140),
};

// 2) A reader who lands on /checkout with nothing in the cart, by deep link or bookmark.
const response = await page.goto(`${BASE}/checkout`, { waitUntil: "networkidle" });
const direct = {
  status: response?.status(),
  url: page.url().replace(BASE, ""),
  h1: (await page.locator("h1").first().textContent().catch(() => "")).trim().slice(0, 60),
  mentionsEmptyCart: (await page.locator("body").innerText()).includes("cart is empty"),
  bodyText: (await page.locator("body").innerText()).replace(/\s+/g, " ").trim().slice(0, 160),
};

// 3) A client-side navigation into /checkout with nothing in the cart.
await page.goto(`${BASE}/cart`, { waitUntil: "networkidle" });
await page.evaluate(() => {
  const a = document.createElement("a");
  a.href = "/checkout";
  a.id = "deep-checkout";
  a.textContent = "Checkout";
  document.querySelector("main")?.appendChild(a);
});
await page.click("#deep-checkout");
await page.waitForTimeout(1800);
const clientNav = {
  url: page.url().replace(BASE, ""),
  h1: (await page.locator("h1").first().textContent().catch(() => "")).trim().slice(0, 60),
  mentionsEmptyCart: (await page.locator("body").innerText()).includes("cart is empty"),
  console: consoleLines.slice(-4),
};
await page.screenshot({ path: process.env.SHOT ?? "/tmp/abort.png", fullPage: false });
console.log(JSON.stringify({ cart, direct, clientNav }, null, 2));
await browser.close();
