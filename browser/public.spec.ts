import { test, expect } from "@playwright/test";
for (const width of [320, 375, 390, 430, 768, 1024, 1280, 1440, 1920]) {
  test("home and planner at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "GO SOMEWHERE",
    );
    const fits = () =>
      page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
    expect(await fits()).toBe(true);
    await page.getByText("Start your journey").first().click();
    await page.getByText("Solo", { exact: true }).last().click();
    await page.getByRole("button", { name: /Continue/ }).click();
    await expect(page.getByText("Age groups")).toBeVisible();
    expect(await fits()).toBe(true);
    await page.getByRole("button", { name: /Continue/ }).click();
    await expect(page.getByRole("status")).toContainText("Please complete");
  });
}
test("guest cannot access admin or customer records", async ({ page }) => {
  for (const path of ["/admin", "/dashboard"]) {
    await page.goto(path);
    await expect(page).toHaveURL(/login/);
  }
});
