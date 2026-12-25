import { expect, test } from "@playwright/test";

test("edits the footer: preview, draft, publish on every page", async ({
  page,
}) => {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill("admin@example.com");
  await page.getByLabel("Password").fill("correct-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await page.getByRole("link", { name: "Manage Site settings" }).click();
  await page.getByRole("link", { name: "Footer", exact: true }).click();

  await page.getByRole("button", { name: "Live preview" }).click();
  const site = page.frameLocator('iframe[title="Live preview of your site"]');
  const name = page.getByLabel("Name in the corner");
  await name.fill("Typed");
  await expect(site.locator(".footer-brand-logo")).toHaveText("Typed.");

  const shows = async (text: string) => {
    await page.goto("/cv");
    await expect(page.locator(".footer-brand-logo")).toHaveText(text);
    await page.goto("/admin/footer");
  };
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(page.getByRole("status")).toContainText("Saved");
  await shows("Jasmin.");
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByRole("status")).toContainText("Published");
  await shows("Typed.");

  // put it back for the tests that follow
  await name.fill("Jasmin");
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByRole("status")).toContainText("Published");
  await shows("Jasmin.");
});
