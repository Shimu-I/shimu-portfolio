import { expect, test } from "@playwright/test";

test("changes the phone view only, from the admin", async ({ page }) => {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill("admin@example.com");
  await page.getByLabel("Password").fill("correct-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await page.setViewportSize({ width: 1400, height: 1000 });
  await page.goto("/admin/phone");
  await page.getByRole("button", { name: "Contact", exact: true }).click();
  const site = page.frameLocator('iframe[title="Live preview of your site"]');
  const status = site.locator(".ct-status");
  const heading = site.locator(".ct-left h2");
  const publish = async () => {
    await page.getByRole("button", { name: "Publish phone view" }).click();
    await expect(page.getByText("Published. It is on your site")).toBeVisible();
  };

  // smaller heading, then the whole panel through the box around it
  await expect(async () => {
    await heading.click();
    await expect(page.locator(".cms-textbox b")).toHaveText("Heading", {
      timeout: 1000,
    });
  }).toPass();
  await page.getByRole("button", { name: "Smaller", exact: true }).click();
  await expect(heading).toHaveCSS("zoom", "0.95");
  await page.getByRole("button", { name: "Pick the box around it" }).click();
  await expect(site.locator(".ct-left")).toHaveClass(/cms-picked/);

  // a hidden part stays faintly in sight while editing
  await status.click();
  await page.getByRole("button", { name: "Hide on phones" }).click();
  await expect(status).toHaveCSS("opacity", "0.25");

  // the other pages can be looked at without losing the changes
  await page.getByRole("button", { name: "Certificates", exact: true }).click();
  await expect(site.locator(".ce-stats")).toBeVisible();
  await publish();

  const visitor = await page.context().newPage();
  await visitor.setViewportSize({ width: 390, height: 844 });
  await visitor.goto("/contact");
  await expect(visitor.locator(".ct-status")).toBeHidden();
  await expect(visitor.locator(".ct-left h2")).toHaveCSS("zoom", "0.95");
  await visitor.setViewportSize({ width: 1280, height: 800 });
  await expect(visitor.locator(".ct-status")).toBeVisible();
  await expect(visitor.locator(".ct-left h2")).toHaveCSS("zoom", "1");

  // put it back
  await page.getByRole("button", { name: "Undo all phone changes" }).click();
  await publish();
  await visitor.setViewportSize({ width: 390, height: 844 });
  await visitor.reload();
  await expect(visitor.locator(".ct-status")).toBeVisible();
});
