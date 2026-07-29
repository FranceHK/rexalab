import { chromium } from "playwright-core";

const outDir = "/private/tmp/claude-501/-Users-francehk-Documents-project-FutureStack/b318b9ca-c738-46c1-917c-7255a062f40f/scratchpad";

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });

const consoleErrors = [];
page.on("console", (msg) => { if (msg.type() === "error") consoleErrors.push(msg.text()); });
page.on("pageerror", (err) => consoleErrors.push(String(err)));

await page.goto("http://localhost:3000", { waitUntil: "load" });
await page.waitForTimeout(2000);

const targets = ["home", "about", "services", "solutions", "products", "process", "portfolio"];
for (const id of targets) {
  await page.evaluate((id) => document.getElementById(id)?.scrollIntoView({ block: "start" }), id);
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${outDir}/final-${id}.png`, timeout: 15000 });
}

// scroll to bottom for CTA + footer
await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
await page.waitForTimeout(600);
await page.screenshot({ path: `${outDir}/final-footer.png`, timeout: 15000 });

console.log("CONSOLE ERRORS:", JSON.stringify(consoleErrors, null, 2));
await browser.close();
