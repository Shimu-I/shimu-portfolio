import { expect, test, type Page } from "@playwright/test";

const publish = async (page: Page) => {
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByRole("status")).toContainText("Published");
};

test("makes a page and sections, then removes them", async ({ page }) => {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill("admin@example.com");
  await page.getByLabel("Password").fill("correct-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await page.getByRole("link", { name: "Manage Your own sections" }).click();
  await page.getByRole("button", { name: "Live preview" }).click();
  const site = page.frameLocator('iframe[title="Live preview of your site"]');

  // a section on the Home page
  await page.getByRole("button", { name: "Add a section" }).click();
  await page.getByLabel(/^Heading .* of section 1$/).fill("Talks I **gave**");
  await page.getByLabel(/^Name in the menu bar.* of section 1$/).fill("Talks");
  await page
    .getByLabel(/^Cards.* of section 1$/)
    .fill("First talk | At UIU | https://example.com");
  await expect(site.locator("#my-talks .own-card h3")).toHaveText("First talk");

  // a page of its own, with a section
  await page.getByRole("button", { name: "Add a page" }).click();
  await page.getByLabel("Name in the menu bar of page 1").fill("Teaching");
  await page.getByLabel("Address after the / of page 1").fill("teaching");
  await page.getByRole("button", { name: "Add a section" }).click();
  await page.getByLabel("On which page of section 2").selectOption("teaching");
  await page.getByLabel(/^Text of section 2$/).fill("I tutor SSC students.");
  await page.getByLabel(/^Text of section 2$/).focus();
  await expect(site.locator(".own-page .own-text")).toHaveText(
    "I tutor SSC students.",
  );

  // nothing is public before Publish
  expect((await page.request.get("/teaching")).status()).toBe(404);
  await publish(page);

  await page.goto("/teaching");
  await expect(page.locator(".own-page .own-text")).toHaveText(
    "I tutor SSC students.",
  );
  const menu = page.locator(".nav-links a");
  await expect(menu).toHaveCount(7);
  await menu.getByText("Talks").click();
  await expect(page.locator("#my-talks h2")).toHaveText("Talks I gave");

  // remove both again
  await page.goto("/admin/custom");
  // a click that comes before the form's scripts have started does nothing
  const removePage = page.getByRole("button", { name: "Remove page 1" });
  await expect(removePage).toBeVisible();
  await expect(async () => {
    if (await removePage.count()) await removePage.click();
    await expect(removePage).toHaveCount(0, { timeout: 500 });
  }).toPass();
  await page.getByRole("button", { name: "Remove section 2" }).click();
  await page.getByRole("button", { name: "Remove section 1" }).click();
  await publish(page);
  await page.goto("/");
  await expect(page.locator(".nav-links a")).toHaveCount(5);
  await expect(page.locator("#my-talks")).toHaveCount(0);
  expect((await page.request.get("/teaching")).status()).toBe(404);
});
