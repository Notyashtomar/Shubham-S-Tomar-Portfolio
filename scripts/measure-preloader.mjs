/**
 * Measure preloader visible duration on plain URL (no ?intro=1).
 * Same browser context so sessionStorage persists across the three runs.
 */
import { chromium } from "@playwright/test";

const BASE = process.env.PORTFOLIO_URL ?? "http://127.0.0.1:5173/";
const MIN_MS = 12000;

async function measureOnce(page, label) {
  const t0 = Date.now();
  await page.goto(BASE, { waitUntil: "domcontentloaded", timeout: 60000 });
  // Preloader is visible while aria-busy="true"
  await page.waitForSelector(".preloader[aria-busy='true']", { timeout: 5000 });
  await page.waitForSelector(".preloader.is-done, .preloader[aria-busy='false']", {
    timeout: 30000,
  });
  // Also wait until body unlock / progress complete as extra signal
  await page.waitForFunction(
    () => {
      const el = document.querySelector(".preloader");
      return el?.classList.contains("is-done") || el?.getAttribute("aria-busy") === "false";
    },
    null,
    { timeout: 30000 },
  );
  const ms = Date.now() - t0;
  console.log(`${label}: ${ms}ms (sessionStorage seen=${await page.evaluate(() => sessionStorage.getItem("sst-portfolio-seen"))})`);
  return ms;
}

const browser = await chromium.launch();
const context = await browser.newContext();
const page = await context.newPage();

const durations = [];
for (let i = 1; i <= 3; i++) {
  durations.push(await measureOnce(page, `visit-${i}`));
}

// Hard reload simulation (same document session)
{
  const t0 = Date.now();
  await page.reload({ waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForSelector(".preloader[aria-busy='true']", { timeout: 5000 });
  await page.waitForSelector(".preloader.is-done, .preloader[aria-busy='false']", {
    timeout: 30000,
  });
  const ms = Date.now() - t0;
  console.log(`hard-reload: ${ms}ms`);
  durations.push(ms);
}

await browser.close();

const plain = durations.slice(0, 3);
const allOk = plain.every((d) => d >= MIN_MS) && durations[3] >= MIN_MS;
console.log("---");
console.log(JSON.stringify({ plainVisits: plain, hardReload: durations[3], minRequired: MIN_MS, pass: allOk }, null, 2));
if (!allOk) process.exit(1);
