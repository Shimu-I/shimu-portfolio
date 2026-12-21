import { expect, test } from "@playwright/test";

test("navigates between pages and toggles the theme", async ({ page }) => {
  await page.goto("/");
  for (const name of ["Projects", "CV", "Certificates", "Contact"]) {
    await page.getByRole("navigation").getByRole("link", { name }).click();
    await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
  }
  const html = page.locator("html");
  const before = await html.getAttribute("data-theme");
  await page.getByRole("button", { name: "Change theme" }).click();
  await expect(html).not.toHaveAttribute("data-theme", before!);
});
