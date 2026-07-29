import { chromium } from "playwright-core";

const outDir = "/private/tmp/claude-501/-Users-francehk-Documents-project-FutureStack/b318b9ca-c738-46c1-917c-7255a062f40f/scratchpad";

const browser = await chromium.launch({
  args: ["--use-gl=angle", "--use-angle=swiftshader-webgl", "--enable-webgl", "--ignore-gpu-blocklist"],
});
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
const consoleErrors = [];
page.on("console", (m) => { if (m.type() === "error") consoleErrors.push(m.text()); });
page.on("pageerror", (e) => consoleErrors.push(String(e)));

await page.goto("http://localhost:3000", { waitUntil: "load" });
await page.waitForTimeout(1500);

const height = await page.evaluate(() => document.body.scrollHeight);
for (let y = 0; y < height; y += 300) {
  await page.evaluate((y) => window.scrollTo(0, y), y);
  await page.waitForTimeout(140);
}
await page.waitForTimeout(1000);

const targets = ["home", "services", "portfolio"];
for (const id of targets) {
  await page.evaluate((id) => document.getElementById(id)?.scrollIntoView({ block: "start" }), id);
  await page.waitForTimeout(1500);
  try {
    await page.screenshot({ path: `${outDir}/settled-${id}.png`, timeout: 15000 });
    console.log("captured", id);
  } catch (e) {
    console.log("FAILED", id, String(e).slice(0, 120));
  }
}

console.log("CONSOLE ERRORS:", JSON.stringify(consoleErrors, null, 2));
await browser.close();
