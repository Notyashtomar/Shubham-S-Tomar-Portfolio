/**
 * Measure preloader duration (~2500–2700ms) + screenshot new meter + collision sanity.
 */
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const URL = process.env.PORTFOLIO_URL ?? "http://127.0.0.1:5173/";
const OUT_DIR = join(dirname(fileURLToPath(import.meta.url)), "..", "preloader_verify_out");
mkdirSync(OUT_DIR, { recursive: true });

function rectsIntersect(a, b, pad = 0.5) {
  const ax1 = a.x + pad;
  const ay1 = a.y + pad;
  const ax2 = a.x + a.width - pad;
  const ay2 = a.y + a.height - pad;
  const bx1 = b.x + pad;
  const by1 = b.y + pad;
  const bx2 = b.x + b.width - pad;
  const by2 = b.y + b.height - pad;
  const iw = Math.max(0, Math.min(ax2, bx2) - Math.max(ax1, bx1));
  const ih = Math.max(0, Math.min(ay2, by2) - Math.max(ay1, by1));
  return iw * ih;
}

async function visibleBox(el) {
  const box = await el.boundingBox();
  if (!box || box.width < 2 || box.height < 2) return null;
  const opacity = await el.evaluate((node) =>
    parseFloat(getComputedStyle(node).opacity || "0"),
  );
  if (opacity < 0.15) return null;
  const text = await el.evaluate((node) => (node.textContent || "").trim());
  return { ...box, opacity, text };
}

async function measure(page) {
  await page.goto(URL, { waitUntil: "domcontentloaded", timeout: 20000 });
  await page.waitForSelector(".preloader[aria-busy='true']", { timeout: 8000 });
  await page.waitForFunction(
    () => Boolean(document.documentElement.dataset.preloaderElapsed),
    null,
    { timeout: 10000 },
  );
  return Number(
    await page.evaluate(() => document.documentElement.dataset.preloaderElapsed),
  );
}

const browser = await chromium.launch();
const durations = [];
for (let i = 1; i <= 3; i++) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    reducedMotion: "no-preference",
  });
  const page = await context.newPage();
  const ms = await measure(page);
  durations.push(ms);
  console.log(`visit-${i}: ${ms}ms`);
  await context.close();
}

const context = await browser.newContext({
  viewport: { width: 1280, height: 800 },
  reducedMotion: "no-preference",
});
const page = await context.newPage();
await page.goto(URL, { waitUntil: "domcontentloaded" });
await page.waitForSelector(".preloader.is-live", { timeout: 8000 });
const start = performance.now();

// Capture meter mid-progress
await page.waitForTimeout(1200);
await page.locator(".preloader__meter").screenshot({
  path: join(OUT_DIR, "meter-mid.png"),
});
await page.screenshot({
  path: join(OUT_DIR, "preloader-mid.png"),
  fullPage: false,
});

const samples = {};
for (const target of [700, 1250, 1900, 2400]) {
  const wait = (target - (performance.now() - start)) / 1000;
  if (wait > 0) await page.waitForTimeout(wait);

  const name = page.locator(".preloader__name");
  const nameOn =
    (await name.count()) &&
    ((await name.getAttribute("class")) || "").includes("is-on");
  const nameBox = nameOn ? await visibleBox(name) : null;
  const meter = page.locator(".preloader__meter");
  const meterBox = (await meter.count()) ? await meter.boundingBox() : null;

  const tokens = [];
  for (const el of await page.locator(".preloader__token.is-on").all()) {
    const b = await visibleBox(el);
    if (b) tokens.push(b);
  }

  const floats = [];
  for (const el of await page.locator(".preloader__float.is-on").all()) {
    const b = await visibleBox(el);
    if (b) {
      const cls = (await el.getAttribute("class")) || "";
      b.kind = cls.includes("preloader__float--edu") ? "edu" : "float";
      floats.push(b);
    }
  }

  const items = [];
  if (nameBox) items.push(["name", nameBox]);
  if (meterBox) items.push(["meter", meterBox]);
  for (const t of tokens) items.push([`token:${t.text}`, t]);
  for (const f of floats) items.push([`${f.kind}:${f.text}`, f]);

  const hits = [];
  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      const [aL, a] = items[i];
      const [bL, b] = items[j];
      if (aL.startsWith("token:") && bL.startsWith("token:")) continue;
      const area = rectsIntersect(a, b);
      if (area > 1) hits.push({ a: aL, b: bL, area: Math.round(area * 100) / 100 });
    }
  }

  const pctText = await page.locator(".preloader__meter-pct").innerText().catch(() => null);
  samples[target] = {
    name_visible: !!nameBox,
    token_count: tokens.length,
    float_count: floats.length,
    pct: pctText,
    edu: floats.filter((f) => f.kind === "edu").map((f) => f.text),
    collisions: hits,
  };
}

await context.close();
await browser.close();

const avg = Math.round(durations.reduce((a, b) => a + b, 0) / durations.length);
const inRange = durations.every((d) => d >= 2450 && d <= 2750);
const collisionHits = Object.values(samples).flatMap((s) => s.collisions);
console.log("---");
console.log(
  JSON.stringify(
    {
      durations,
      avg,
      targetRange: "2500-2700 (±50)",
      durationPass: inRange,
      collisionCount: collisionHits.length,
      screenshots: [
        join(OUT_DIR, "meter-mid.png"),
        join(OUT_DIR, "preloader-mid.png"),
      ],
      samples,
    },
    null,
    2,
  ),
);
if (!inRange) process.exit(2);
if (collisionHits.length) process.exit(3);
