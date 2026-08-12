/**
 * Brutal preloader QA — duration, progress monotonicity, viewports, remounts.
 * Target: http://127.0.0.1:5173/ (plain URL)
 */
import { chromium } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const BASE = process.env.PORTFOLIO_URL ?? "http://127.0.0.1:5173/";
const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "preloader_verify_out", "brutal");
mkdirSync(OUT, { recursive: true });

const VIEWPORTS = [
  { name: "iphone-se", width: 375, height: 667 },
  { name: "iphone-14", width: 390, height: 844 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "desktop-1280", width: 1280, height: 800 },
  { name: "desktop-1440", width: 1440, height: 900 },
  { name: "desktop-1920", width: 1920, height: 1080 },
];

const report = {
  ok: true,
  errors: [],
  durations: [],
  progress: null,
  viewports: {},
  extras: {},
};

function fail(msg) {
  report.ok = false;
  report.errors.push(msg);
  console.error("FAIL:", msg);
}

function rectsIntersect(a, b, pad = 1) {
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
  const opacity = await el.evaluate((n) => parseFloat(getComputedStyle(n).opacity || "0"));
  if (opacity < 0.12) return null;
  const text = await el.evaluate((n) => (n.textContent || "").trim());
  return { ...box, opacity, text };
}

async function waitBootDone(page, timeout = 12000) {
  await page.waitForFunction(
    () => Boolean(document.documentElement.dataset.preloaderElapsed),
    null,
    { timeout },
  );
  return Number(await page.evaluate(() => document.documentElement.dataset.preloaderElapsed));
}

async function collectCollisions(page) {
  const name = page.locator(".preloader__name.is-on");
  const nameBox = (await name.count()) ? await visibleBox(name) : null;
  const meter = page.locator(".preloader__meter");
  const meterBox = (await meter.count()) ? await meter.boundingBox() : null;
  const eduBoxes = [];
  const floatBoxes = [];
  for (const el of await page.locator(".preloader__float.is-on").all()) {
    const b = await visibleBox(el);
    if (!b) continue;
    const cls = (await el.getAttribute("class")) || "";
    if (cls.includes("preloader__float--edu")) eduBoxes.push(b);
    else floatBoxes.push(b);
  }
  const hits = [];
  const named = [];
  if (nameBox) named.push(["name", nameBox]);
  if (meterBox) named.push(["meter", meterBox]);
  for (const e of eduBoxes) named.push([`edu:${e.text}`, e]);
  for (const f of floatBoxes) named.push([`float:${f.text}`, f]);

  for (let i = 0; i < named.length; i++) {
    for (let j = i + 1; j < named.length; j++) {
      const [aL, a] = named[i];
      const [bL, b] = named[j];
      // floats may lightly overlap each other; only flag against name/meter/edu
      const critical = (l) => l === "name" || l === "meter" || l.startsWith("edu:");
      if (!critical(aL) && !critical(bL)) continue;
      if (aL.startsWith("float:") && bL.startsWith("float:")) continue;
      const area = rectsIntersect(a, b);
      if (area > 4) hits.push({ a: aL, b: bL, area: Math.round(area) });
    }
  }
  return { hits, nameBox, meterBox };
}

async function viewportChecks(page, vp) {
  const overflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    bodyScroll: document.body.scrollWidth,
  }));
  const horizontalOverflow =
    overflow.scrollWidth > overflow.clientWidth + 1 ||
    overflow.bodyScroll > overflow.clientWidth + 1;

  const name = page.locator(".preloader__name.is-on");
  const meter = page.locator(".preloader__meter");
  const nameBox = (await name.count()) ? await visibleBox(name) : null;
  const meterBox = (await meter.count()) ? await meter.boundingBox() : null;

  const pad = 2;
  const nameClipped =
    !nameBox ||
    nameBox.x < -pad ||
    nameBox.y < -pad ||
    nameBox.x + nameBox.width > vp.width + pad ||
    nameBox.y + nameBox.height > vp.height + pad;
  const meterClipped =
    !meterBox ||
    meterBox.x < -pad ||
    meterBox.y < -pad ||
    meterBox.x + meterBox.width > vp.width + pad ||
    meterBox.y + meterBox.height > vp.height + pad;

  const { hits } = await collectCollisions(page);

  // Outside viewport badly: any visible float with >40% of box outside
  const outside = [];
  for (const el of await page.locator(".preloader__float.is-on").all()) {
    const b = await visibleBox(el);
    if (!b) continue;
    const ix1 = Math.max(0, b.x);
    const iy1 = Math.max(0, b.y);
    const ix2 = Math.min(vp.width, b.x + b.width);
    const iy2 = Math.min(vp.height, b.y + b.height);
    const vis = Math.max(0, ix2 - ix1) * Math.max(0, iy2 - iy1);
    const area = b.width * b.height;
    if (area > 0 && vis / area < 0.55) outside.push(b.text);
  }

  return {
    horizontalOverflow,
    nameClipped,
    meterClipped,
    collisions: hits,
    outside,
    nameBox,
    meterBox,
  };
}

const browser = await chromium.launch();

// --- Duration + progress sampling (1280) ---
{
  console.log("\n== Duration + progress sampling ==");
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    reducedMotion: "no-preference",
  });
  const page = await context.newPage();
  await page.goto(BASE, { waitUntil: "domcontentloaded", timeout: 30000 });
  await page.waitForSelector(".preloader[aria-busy='true']", { timeout: 8000 });

  const samples = [];
  const start = performance.now();
  let last = -1;
  let jumps = 0;
  let nanHits = 0;
  while (performance.now() - start < 3200) {
    const snap = await page.evaluate(() => {
      const el = document.querySelector(".preloader");
      const pctEl = document.querySelector(".preloader__meter-pct");
      const p = getComputedStyle(el?.querySelector(".preloader__meter") || document.body)
        .getPropertyValue("--p");
      return {
        done: el?.classList.contains("is-done") || false,
        pctText: (pctEl?.textContent || "").trim(),
        pRaw: p,
        hasMeter: Boolean(document.querySelector(".preloader__meter")),
        hasBar: Boolean(document.querySelector(".preloader__bar")),
      };
    });
    const t = Math.round(performance.now() - start);
    let pNum = Number.parseFloat(snap.pRaw);
    if (!Number.isFinite(pNum)) {
      nanHits++;
      pNum = NaN;
    }
    const pctNum = Number.parseInt(snap.pctText, 10);
    if (Number.isFinite(pNum) && last >= 0 && pNum + 0.0001 < last) jumps++;
    if (Number.isFinite(pNum)) last = pNum;
    samples.push({ t, p: pNum, pct: pctNum, done: snap.done });
    if (snap.done) break;
    await page.waitForTimeout(120);
  }

  const elapsed = await page
    .evaluate(() => Number(document.documentElement.dataset.preloaderElapsed || 0))
    .catch(() => 0);
  report.durations.push(elapsed);
  report.progress = {
    elapsed,
    samples: samples.length,
    nanHits,
    backwardJumps: jumps,
    hasMeter: samples.some(Boolean),
    first: samples[0],
    mid: samples[Math.floor(samples.length / 2)],
    last: samples[samples.length - 1],
  };

  if (!(elapsed >= 2200 && elapsed <= 3000)) fail(`duration ${elapsed}ms outside 2200–3000`);
  if (nanHits) fail(`progress --p had ${nanHits} NaN samples`);
  if (jumps > 1) fail(`progress moved backward ${jumps} times`);
  const usedOldBar = await page.evaluate(() => Boolean(document.querySelector(".preloader__bar")));
  // after done, meter still in DOM; check during run via samples
  const sawMeter = await page.evaluate(() =>
    Boolean(document.querySelector(".preloader__meter")),
  );
  if (!sawMeter) fail("cinematic meter missing");
  if (usedOldBar) fail("old flat .preloader__bar still present");

  await page.screenshot({ path: join(OUT, "desktop-end.png") });
  await context.close();
  console.log("duration", elapsed, "samples", samples.length, "jumps", jumps, "nan", nanHits);
}

// --- Rapid reload 3× ---
{
  console.log("\n== Rapid reload 3× ==");
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    reducedMotion: "no-preference",
  });
  const page = await context.newPage();
  const ds = [];
  for (let i = 0; i < 3; i++) {
    await page.goto(BASE, { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.waitForSelector(".preloader[aria-busy='true']", { timeout: 8000 });
    const d = await waitBootDone(page, 12000);
    ds.push(d);
    console.log(`reload-${i + 1}: ${d}ms`);
  }
  report.extras.rapidReload = ds;
  report.durations.push(...ds);
  for (const d of ds) {
    if (!(d >= 2200 && d <= 3000)) fail(`rapid reload duration ${d}ms out of range`);
  }
  const spread = Math.max(...ds) - Math.min(...ds);
  if (spread > 400) fail(`rapid reload spread ${spread}ms too unstable`);
  await context.close();
}

// --- reduced motion ---
{
  console.log("\n== prefers-reduced-motion ==");
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  const t0 = performance.now();
  await page.goto(BASE, { waitUntil: "domcontentloaded" });
  await page.waitForSelector(".preloader", { timeout: 8000 });
  await page.waitForFunction(
    () => document.querySelector(".preloader")?.classList.contains("is-done"),
    null,
    { timeout: 5000 },
  );
  const wall = Math.round(performance.now() - t0);
  report.extras.reducedMotionWallMs = wall;
  if (wall > 1500) fail(`reduced-motion too long: ${wall}ms`);
  console.log("reduced-motion wall", wall);
  await context.close();
}

// --- ?skip=1 ---
{
  console.log("\n== ?skip=1 ==");
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    reducedMotion: "no-preference",
  });
  const page = await context.newPage();
  await page.goto(new URL("?skip=1", BASE).toString(), { waitUntil: "domcontentloaded" });
  await page.waitForSelector(".preloader[aria-busy='true']", { timeout: 8000 });
  const d = await waitBootDone(page, 5000);
  report.extras.skipMs = d;
  if (!(d >= 200 && d <= 900)) fail(`skip path ${d}ms not short`);
  console.log("skip", d);
  await context.close();
}

// --- StrictMode remount: navigate away? simulate by reload mid-boot then full ---
{
  console.log("\n== Remount / not instant finish ==");
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    reducedMotion: "no-preference",
  });
  const page = await context.newPage();
  await page.goto(BASE, { waitUntil: "domcontentloaded" });
  await page.waitForSelector(".preloader.is-live", { timeout: 8000 });
  await page.waitForTimeout(400);
  // Soft remount via React: hard reload mid-boot
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForSelector(".preloader[aria-busy='true']", { timeout: 8000 });
  const early = await page.evaluate(() => {
    const el = document.querySelector(".preloader");
    return {
      done: el?.classList.contains("is-done"),
      p: getComputedStyle(el?.querySelector(".preloader__meter") || document.body).getPropertyValue("--p"),
    };
  });
  if (early.done) fail("preloader finished instantly after remount/reload");
  const p0 = Number.parseFloat(early.p);
  if (Number.isFinite(p0) && p0 > 0.85) fail(`progress already ${p0} right after remount`);
  const d = await waitBootDone(page, 12000);
  report.extras.remountDuration = d;
  if (!(d >= 2200 && d <= 3000)) fail(`remount duration ${d}ms out of range`);
  console.log("remount duration", d, "early p", early.p);
  await context.close();
}

// --- Viewport matrix ---
console.log("\n== Viewport matrix ==");
for (const vp of VIEWPORTS) {
  const context = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    reducedMotion: "no-preference",
  });
  const page = await context.newPage();
  await page.goto(BASE, { waitUntil: "domcontentloaded", timeout: 30000 });
  await page.waitForFunction(
    () => Boolean(document.documentElement.dataset.preloaderStarted),
    null,
    { timeout: 8000 },
  );

  const row = { pass: true, notes: [], mid: null, end: null, duration: null };

  const bootElapsed = async () =>
    page.evaluate(() => {
      const started = Number(document.documentElement.dataset.preloaderStarted || 0);
      return performance.now() - started;
    });

  const sampleAt = async (label, targetMs) => {
    // Wait until boot-clock hits target (not wall clock after selector)
    for (;;) {
      const e = await bootElapsed();
      if (e >= targetMs - 16) break;
      await page.waitForTimeout(Math.min(30, Math.max(5, targetMs - e)));
    }
    const snap = await page.evaluate(() => {
      const el = document.querySelector(".preloader");
      const started = Number(document.documentElement.dataset.preloaderStarted || 0);
      return {
        busy: el?.getAttribute("aria-busy") === "true",
        done: el?.classList.contains("is-done") || false,
        pct: (document.querySelector(".preloader__meter-pct")?.textContent || "").trim(),
        t: performance.now() - started,
      };
    });
    if (!snap.busy || snap.done) {
      return {
        shot: null,
        checks: null,
        pct: snap.pct,
        t: Math.round(snap.t),
        missed: true,
      };
    }
    const shot = join(OUT, `${vp.name}-${label}.png`);
    // Capture visuals + geometry immediately after the clock snap
    const [checks] = await Promise.all([
      viewportChecks(page, vp),
      page.screenshot({ path: shot, fullPage: false }),
    ]);
    return { shot, checks, pct: snap.pct, t: Math.round(snap.t), missed: false };
  };

  try {
    row.mid = await sampleAt("mid", 1200);
    row.end = await sampleAt("end", 2100);
    for (const phase of ["mid", "end"]) {
      const sample = row[phase];
      if (sample.missed || !sample.checks) {
        row.pass = false;
        row.notes.push(`${phase}: preloader already gone at ~${sample.t}ms`);
        continue;
      }
      const c = sample.checks;
      if (c.horizontalOverflow) {
        row.pass = false;
        row.notes.push(`${phase}: horizontal overflow`);
      }
      if (c.nameClipped) {
        row.pass = false;
        row.notes.push(`${phase}: name clipped`);
      }
      if (c.meterClipped) {
        row.pass = false;
        row.notes.push(`${phase}: meter clipped`);
      }
      if (c.collisions.length) {
        row.pass = false;
        row.notes.push(`${phase}: collisions ${JSON.stringify(c.collisions)}`);
      }
      if (c.outside.length) {
        row.pass = false;
        row.notes.push(`${phase}: outside viewport ${c.outside.join("|")}`);
      }
    }
    // finish for duration
    const d = await waitBootDone(page, 8000).catch(() => null);
    row.duration = d;
    if (d != null && !(d >= 2200 && d <= 3000)) {
      row.pass = false;
      row.notes.push(`duration ${d}`);
    }
  } catch (e) {
    row.pass = false;
    row.notes.push(String(e.message || e));
  }

  report.viewports[vp.name] = row;
  if (!row.pass) fail(`${vp.name}: ${row.notes.join("; ")}`);
  console.log(
    vp.name,
    row.pass ? "PASS" : "FAIL",
    row.duration,
    row.notes.join(" | ") || "ok",
  );
  await context.close();
}

await browser.close();

const avg =
  report.durations.length > 0
    ? Math.round(report.durations.reduce((a, b) => a + b, 0) / report.durations.length)
    : null;
report.avgDuration = avg;

const outPath = join(OUT, "report.json");
writeFileSync(outPath, JSON.stringify(report, null, 2));
console.log("\n=== SUMMARY ===");
console.log(JSON.stringify({ ok: report.ok, avgDuration: avg, errors: report.errors, extras: report.extras }, null, 2));
console.log("full report:", outPath);
if (!report.ok) process.exit(1);
