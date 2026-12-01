// Renders brand/icon.png (256) and brand/icon@2x.png (512) from icon.svg with the browser the tests use.
import { chromium } from "playwright-core";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const exe = process.argv[2];
const svg = readFileSync(new URL("./icon.svg", import.meta.url), "utf8");
const out = fileURLToPath(new URL("../custom_components/shabbat_clock/brand/", import.meta.url));
const browser = await chromium.launch({ executablePath: exe, headless: true });
for (const [size, name] of [[256, "icon.png"], [512, "icon@2x.png"]]) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(`<html><body style="margin:0;background:transparent">${svg.replace('width="256" height="256"', `width="${size}" height="${size}"`)}</body></html>`);
  await page.screenshot({ path: out + name, omitBackground: true, clip: { x: 0, y: 0, width: size, height: size } });
  await page.close();
}
await browser.close();
