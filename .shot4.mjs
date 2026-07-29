import { chromium } from "playwright-core";

const outDir = "/private/tmp/claude-501/-Users-francehk-Documents-project-FutureStack/b318b9ca-c738-46c1-917c-7255a062f40f/scratchpad";

const browser = await chromium.launch({
  args: [
    "--use-gl=angle",
    "--use-angle=swiftshader-webgl",
    "--enable-webgl",
    "--ignore-gpu-blocklist",
    "--disable-gpu-sandbox",
  ],
});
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
  try {
    await page.screenshot({ path: `${outDir}/final-${id}.png`, timeout: 12000, animations: "disabled" });
    console.log("captured", id);
  } catch (e) {
    console.log("FAILED", id, String(e).slice(0, 150));
  }
}

await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
await page.waitForTimeout(600);
try {
  await page.screenshot({ path: `${outDir}/final-footer.png`, timeout: 12000, animations: "disabled" });
  console.log("captured footer");
} catch (e) {
  console.log("FAILED footer", String(e).slice(0, 150));
}

console.log("CONSOLE ERRORS:", JSON.stringify(consoleErrors, null, 2));
await browser.close();
