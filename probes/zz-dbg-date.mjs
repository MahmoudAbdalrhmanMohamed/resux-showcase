import { chromium } from "playwright-core";
const BASE = process.env.BASE;
const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const ctx = await browser.newContext();
await ctx.addCookies([{ name: "nun-session", value: "demo@nun.studio", url: BASE }]);
const page = await ctx.newPage();
const logs = [];
page.on("console", (m) => logs.push(`${m.type()}: ${m.text().slice(0, 200)}`));
page.on("pageerror", (e) => logs.push(`pageerror: ${e.message.slice(0, 200)}`));
await page.addInitScript(() => localStorage.setItem("nun-cart-v1", JSON.stringify([{ slug: "giza-vase", qty: 1, finish: "Ochre" }])));
await page.goto(`${BASE}/checkout`, { waitUntil: "networkidle" });
await page.waitForTimeout(2500);
const info = await page.evaluate(() => {
  const island = document.querySelector("[data-rx-vue-island]");
  return {
    islandCount: document.querySelectorAll("[data-rx-vue-island]").length,
    islandHtml: island?.outerHTML.slice(0, 300) ?? null,
    hidden: document.querySelector("#delivery-date")?.outerHTML ?? null,
    dateInputs: [...document.querySelectorAll('input[type="date"]')].map((el) => el.outerHTML.slice(0, 120)),
    stepText: document.querySelectorAll("section.step")[1]?.innerText?.slice(0, 200) ?? null,
  };
});
console.log(JSON.stringify({ info, logs: logs.slice(-8) }, null, 2));
await browser.close();
