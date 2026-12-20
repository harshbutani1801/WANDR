import { chromium } from "playwright";
import fs from "node:fs";
import sharp from "sharp";
const mode = process.argv[2] || "after";
const refs = mode === "references";
const out = "design/" + mode;
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: "msedge" });
const urls = refs
  ? [
      "https://columbus-travel.com/",
      "https://www.marthakingtravel.com/",
      "https://howtotimetravel.rights4time.com/",
    ]
  : ["http://localhost:3188/"];
const sizes = [
  [390, 844],
  [768, 1024],
  [1024, 768],
  [1440, 900],
  [1920, 1080],
];
async function capture(url, i) {
  for (const [width, height] of sizes) {
    if (refs && ![390, 1440].includes(width)) continue;
    const page = await browser.newPage({
      viewport: { width, height },
      isMobile: width === 390,
      hasTouch: width === 390,
    });
    const name = out + "/" + i + "-" + width;
    try {
      await page.addInitScript(() => {
        window.stats = { cls: 0 };
        new PerformanceObserver((l) => {
          for (const e of l.getEntries())
            if (!e.hadRecentInput) window.stats.cls += e.value;
        }).observe({ type: "layout-shift", buffered: true });
        new PerformanceObserver((l) => {
          for (const e of l.getEntries()) window.stats.lcp = e.startTime;
        }).observe({ type: "largest-contentful-paint", buffered: true });
      });
      await page.goto(url, { waitUntil: "domcontentloaded", timeout: 25000 });
      await page.waitForTimeout(refs ? 5500 : 3000);
      console.log(
        name,
        await page.evaluate(() => {
          const resources = performance.getEntriesByType("resource");
          const bytes = (t) =>
            resources
              .filter((r) =>
                t === "js"
                  ? r.name.includes(".js")
                  : r.initiatorType === "img" || r.name.includes("_next/image"),
              )
              .reduce((s, r) => s + r.transferSize, 0);
          return [
            document.title,
            document.body.innerText.slice(0, 110),
            document.documentElement.scrollWidth,
            bytes("js"),
            bytes("img"),
            window.stats,
            getComputedStyle(document.querySelector("h1") || document.body)
              .font,
          ];
        }),
      );
      await shot(page, name);
      if (refs) {
        await page.mouse.wheel(0, 720);
        await page.waitForTimeout(1000);
        await shot(page, name + "-scroll");
      }
      if (!refs && mode !== "before") {
        if (width === 1440 || width === 390) {
          for (const selector of [
            ".intro",
            ".gallery",
            ".reveal",
            ".tribe",
            ".journal",
            ".final",
          ]) {
            await page
              .locator(selector)
              .first()
              .evaluate((e) => e.scrollIntoView());
            await page.waitForTimeout(650);
            await shot(page, out + "/" + selector.slice(1) + "-" + width);
          }
        }
        for (const path of [
          "about",
          "experiences",
          "how-it-works",
          "travel-buddy",
          "stories",
          "faq",
          "contact",
          "plan-my-trip",
          "login",
        ]) {
          await page.goto(url + path);
          await page.evaluate(async () => {
            await document.fonts.ready;
            await Promise.all(
              [...document.images]
                .filter((i) => i.getBoundingClientRect().top < innerHeight)
                .map((i) => i.decode().catch(() => {})),
            );
          });
          await page.waitForTimeout(380);
          await shot(page, out + "/" + path + "-" + width);
          if (
            await page.evaluate(
              () => document.documentElement.scrollWidth > innerWidth,
            )
          )
            console.log("OVERFLOW", width, path);
        }
      }
    } catch (e) {
      console.log(name, e.message.slice(0, 150));
    } finally {
      await page.close();
    }
  }
}
async function shot(page, name) {
  const buf = await page.screenshot({
    path: name + ".jpg",
    quality: 86,
    timeout: 9000,
  });
  await sharp(buf)
    .resize({ width: 420 })
    .toFile(name + "-sm.jpg");
}
await Promise.all(urls.map(capture));
await browser.close();
