import { chromium } from "playwright-core";
const BASE = process.env.BASE;
const SHOT = process.env.SHOT ?? "/tmp/stale.png";
const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
await ctx.addCookies([{ name: "nun-session", value: "demo@nun.studio", url: BASE }]);
const page = await ctx.newPage();
const errors = [];
const consoleLines = [];
page.on("console", (m) => consoleLines.push(m.text()));
page.on("pageerror", (e) => errors.push(e.message.slice(0, 160)));
const requests = [];
page.on("request", (r) => requests.push(r.url().replace(/^https?:\/\/[^/]+/, "")));
await page.addInitScript(() => {
  globalThis.__NAV_EVENTS__ = [];
  document.addEventListener("resux:navigation-error", (event) => {
    const detail = { path: event?.detail?.path, message: event?.detail?.message };
    globalThis.__NAV_EVENTS__.push(detail);
    // A full-load fallback replaces the document, so the page-side array is lost; a console line survives.
    console.log("NAV_ERROR_EVENT " + JSON.stringify(detail));
  });
});
await page.goto(`${BASE}/account`, { waitUntil: "networkidle" });
const before = { url: page.url().replace(BASE, ""), h1: (await page.locator("h1").first().textContent()).trim() };
const cardCount = await page.locator(".order-card").count();
await page.evaluate(() => {
  const link = document.querySelector(".order-card") || document.querySelector('a[href^="/order/"]');
  if (link) { link.setAttribute("href", "/order/does-not-exist-0000"); link.click(); }
  else { const a = document.createElement("a"); a.href = "/order/does-not-exist-0000"; document.body.appendChild(a); a.click(); }
});
await page.waitForTimeout(2500);
const after = {
  url: page.url().replace(BASE, ""),
  h1: (await page.locator("h1").first().textContent().catch(() => "")).trim().slice(0, 80),
  eyebrow: (await page.locator(".eyebrow").first().textContent().catch(() => "")).trim().slice(0, 40),
  mainText: (await page.locator("main").innerText().catch(() => "")).replace(/\s+/g, " ").trim().slice(0, 160),
  events: await page.evaluate(() => globalThis.__NAV_EVENTS__ || []),
};
await page.screenshot({ path: SHOT, fullPage: false });
console.log(JSON.stringify({ before, cardCount, after, requests: requests.slice(-4), navEventLines: consoleLines.filter((l) => l.startsWith("NAV_ERROR_EVENT")), errors }, null, 2));
await browser.close();
