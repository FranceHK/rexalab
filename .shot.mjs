import { chromium } from "playwright-core";

const outDir = "/private/tmp/claude-501/-Users-francehk-Documents-project-FutureStack/b318b9ca-c738-46c1-917c-7255a062f40f/scratchpad";

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });

const consoleErrors = [];
page.on("console", (msg) => {
  if (msg.type() === "error") consoleErrors.push(msg.text());
});
page.on("pageerror", (err) => consoleErrors.push(String(err)));

await page.goto("http://localhost:3000", { waitUntil: "networkidle" });

const height = await page.evaluate(() => document.body.scrollHeight);
const step = 400;
for (let y = 0; y < height; y += step) {
  await page.evaluate((y) => window.scrollTo(0, y), y);
  await page.waitForTimeout(120);
}
await page.evaluate(() => window.scrollTo(0, 0));
await page.waitForTimeout(300);

await page.screenshot({ path: `${outDir}/full-dark.png`, fullPage: true });

console.log("CONSOLE ERRORS:", JSON.stringify(consoleErrors, null, 2));

await browser.close();
