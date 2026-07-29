import { chromium } from "playwright-core";

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
const logs = [];
page.on("console", (m) => logs.push(`[${m.type()}] ${m.text()}`));
page.on("pageerror", (e) => logs.push(`[pageerror] ${e.message}`));

await page.goto("http://localhost:3000", { waitUntil: "load" });
await page.waitForTimeout(1500);

const height = await page.evaluate(() => document.body.scrollHeight);
for (let y = 0; y < height; y += 350) {
  await page.evaluate((y) => window.scrollTo(0, y), y);
  await page.waitForTimeout(150);
}
await page.waitForTimeout(1000);

const info = await page.evaluate(() => {
  const cs = getComputedStyle;
  const cards = Array.from(document.querySelectorAll('#services [data-reveal="left"], #services [data-reveal="right"]'));
  return cards.slice(0, 4).map((el) => ({
    revealAttr: el.getAttribute('data-reveal'),
    opacity: cs(el).opacity,
    inlineStyle: el.getAttribute('style'),
    rectTop: el.getBoundingClientRect().top,
  }));
});
console.log("SERVICE CARDS:", JSON.stringify(info, null, 2));
console.log("LOGS:\n" + logs.slice(0, 20).join("\n"));

await browser.close();
