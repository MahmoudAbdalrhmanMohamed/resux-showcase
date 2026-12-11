import { chromium } from "playwright-core";
const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await page.goto(`${process.env.BASE}/shop`, { waitUntil: "networkidle" });
await page.screenshot({ path: process.env.SHOT, fullPage: false });
console.log(JSON.stringify(await page.evaluate(() => ({ bodyBg: getComputedStyle(document.body).backgroundColor, htmlClass: document.documentElement.className, themeAttr: document.documentElement.getAttribute("data-theme"), styleTags: document.querySelectorAll("style").length })), null, 2));
await browser.close();
