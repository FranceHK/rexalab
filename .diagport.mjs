import { chromium } from "playwright-core";

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
await page.goto("http://localhost:3000", { waitUntil: "load" });
await page.waitForTimeout(1500);

const height = await page.evaluate(() => document.body.scrollHeight);
for (let y = 0; y < height; y += 300) {
  await page.evaluate((y) => window.scrollTo(0, y), y);
  await page.waitForTimeout(140);
}
await page.waitForTimeout(1000);

await page.evaluate(() => document.getElementById("portfolio")?.scrollIntoView({ block: "start" }));
await page.waitForTimeout(1500);

const info = await page.evaluate(() => {
  const cs = getComputedStyle;
  const section = document.getElementById("portfolio");
  const cards = Array.from(document.querySelectorAll('#portfolio [data-reveal]'));
  return {
    sectionExists: !!section,
    sectionRect: section?.getBoundingClientRect(),
    sectionHTML_len: section?.innerHTML.length,
    cardCount: cards.length,
    cards: cards.slice(0, 3).map((el) => ({
      opacity: cs(el).opacity,
      display: cs(el).display,
      height: el.getBoundingClientRect().height,
      style: el.getAttribute('style'),
    })),
  };
});
console.log("PORTFOLIO INFO:", JSON.stringify(info, null, 2));
await browser.close();
