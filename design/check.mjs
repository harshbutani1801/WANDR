import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
const browser = await chromium.launch({ channel: "msedge" });
const context = await browser.newContext();
const page = await context.newPage();
for (const path of [
  "",
  "experiences",
  "travel-buddy",
  "about",
  "stories",
  "how-it-works",
  "faq",
  "contact",
  "plan-my-trip",
  "login",
]) {
  await page.goto("http://localhost:3188/" + path);
  await page.waitForTimeout(400);
  const audit = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  console.log(
    path || "home",
    JSON.stringify(
      audit.violations.map((v) => [
        v.id,
        v.nodes.slice(0, 3).map((n) => n.target),
      ]),
    ),
  );
}
await browser.close();
