import { test, expect } from "@playwright/test";
test("keyboard navigation and optional sample reveal", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const menu = page.getByRole("button", { name: "Open menu" });
  await menu.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  const seal = page.locator(".envelope summary");
  await seal.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText("Coorg, India")).toBeVisible();
  await page.keyboard.press("Space");
  await expect(page.getByText("Coorg, India")).toBeHidden();
  await page.locator(".faq summary").first().click();
  await expect(page.locator(".faq details[open]")).toHaveCount(1);
});
test("coastal choice survives backtracking", async ({ page }) => {
  await page.goto("/");
  await page.getByText("Somewhere coastal").click();
  await expect(page).toHaveURL(/vibe=Beaches/);
  const next = () => page.getByRole("button", { name: /Continue/ }).click();
  await page.getByRole("radio", { name: "Solo", exact: true }).click();
  await next();
  await page.getByText("Yes", { exact: true }).click();
  await page.getByLabel("Age groups").fill("25-35");
  await next();
  await next();
  await page.locator("input[type=date]").first().fill("2035-03-01");
  await page.locator("input[type=date]").last().fill("2035-03-07");
  await page.getByText("Yes", { exact: true }).click();
  await next();
  await page.getByLabel(/Minimum per/).fill("10000");
  await page.getByLabel(/Maximum per/).fill("15000");
  await page.getByText("Firm", { exact: true }).click();
  await page.getByText("Meals", { exact: true }).click();
  await next();
  await expect(page.getByRole("checkbox", { name: "Beaches" })).toBeChecked();
  await page.getByRole("button", { name: "Previous" }).click();
  await expect(page.getByLabel(/Maximum per/)).toHaveValue("15000");

  await next();
  await next();
  for (const choice of [
    "Domestic",
    "Train",
    "Resort",
    "Photography",
    "Vegetarian",
    "Independent",
    "Balanced",
    "None",
  ]) {
    await page.getByText(choice, { exact: true }).click();
    await next();
  }
  await page.getByText("Mystery with clues", { exact: true }).click();
  await page.getByLabel("Preferred reveal timing").fill("A day before");
  await next();
  await page.getByText("One travel companion", { exact: true }).click();
  await expect(page.getByLabel("Your age")).toBeVisible();
  await page.getByText("No travel buddy", { exact: true }).click();
  await expect(page.getByLabel("Your age")).toHaveCount(0);
  await next();
  await next();
  await page.getByLabel("Full name").fill("Test Traveller");
  await page.locator("input[type=email]").fill("test@example.org");
  await page.locator("input[type=tel]").fill("9999999999");
  await page.getByRole("radio", { name: "Email" }).check();
  await page.getByRole("checkbox", { name: /privacy notice/ }).check();
  await next();
  await expect(
    page.getByRole("heading", { name: "Review your trip" }),
  ).toBeVisible();
  await expect(
    page.getByText("Test Traveller", { exact: false }),
  ).toBeVisible();
  await page.getByText("Edit step 6", { exact: true }).click();
  await expect(page.getByRole("checkbox", { name: "Beaches" })).toBeChecked();
});
