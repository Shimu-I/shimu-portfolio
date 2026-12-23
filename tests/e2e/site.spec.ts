import { expect, test } from "@playwright/test";

test("navigates between pages and toggles the theme", async ({ page }) => {
  await page.goto("/");
  for (const [link, heading] of [
    ["Projects", "Projects"],
    ["CV", "Curriculum Vitae"],
    ["Certificates", "Certificates"],
    ["Contact", "Let’s connect"],
  ]) {
    await page
      .getByRole("navigation")
      .getByRole("link", { name: link, exact: true })
      .click();
    await expect(
      page.getByRole("heading", { level: 1, name: heading }),
    ).toBeVisible();
  }
  const html = page.locator("html");
  const before = await html.getAttribute("data-theme");
  await page.getByRole("button", { name: "Toggle dark mode" }).click();
  await expect(html).not.toHaveAttribute("data-theme", before!);
});
