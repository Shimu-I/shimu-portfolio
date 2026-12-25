import { expect, test } from "@playwright/test";

test("edits the hero: preview, draft, publish", async ({ page }) => {
  await page.goto("/admin/hero");
  await expect(page).toHaveURL(/\/admin\/login$/);
  await page.getByLabel("Email").fill("admin@example.com");
  await page.getByLabel("Password").fill("correct-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await page.getByRole("link", { name: "Manage Hero" }).click();

  await page.getByRole("button", { name: "Live preview" }).click();
  const site = page.frameLocator('iframe[title="Live preview of your site"]');
  await page.getByLabel("Name", { exact: true }).fill("Typed Name");
  await page.getByRole("button", { name: "Add a chip" }).click();
  await page.getByLabel("Text of chip 6").fill("Robotics");
  await expect(site.locator(".hm-hero h1")).toContainText("Typed Name");
  await expect(site.locator(".hm-focus li")).toHaveCount(6);
  // drag the second button in front of the first
  await page
    .getByTitle("Drag button 2")
    .dragTo(page.getByLabel("Text of button 1"));
  await expect(page.getByLabel("Text of button 1")).toHaveValue("Download CV");
  await expect(site.locator(".hm-actions a").first()).toHaveText("Download CV");
  await page.getByLabel("Snow falls on the home page").uncheck();
  await expect(site.locator(".hm-snow")).toHaveCount(0);

  const home = async (name: string) => {
    await page.goto("/");
    await expect(page.locator(".hm-hero h1")).toContainText(name);
    await page.goto("/admin/hero");
  };
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(page.getByRole("status")).toContainText("Saved");
  await home("Jasmin Sultana");
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByRole("status")).toContainText("Published");
  await home("Typed Name");

  // an unsafe link is refused and the typing is kept
  await page.getByLabel("Link of button 1").fill("javascript:alert(1)");
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.locator(".cms-error")).toContainText("must start with");
  await expect(page.getByLabel("Link of button 1")).toHaveValue(
    "javascript:alert(1)",
  );

  // put it back for the tests that follow
  await page.goto("/admin/hero");
  await page.getByRole("button", { name: "Use this version" }).first().click();
  // wait for the old version to reach the form before publishing it
  await expect(page.getByLabel("Name", { exact: true })).toHaveValue(
    "Jasmin Sultana",
  );
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByRole("status")).toContainText("Published");
  await home("Jasmin Sultana");
});

test("drags things around inside the live preview", async ({ page }) => {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill("admin@example.com");
  await page.getByLabel("Password").fill("correct-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await page.setViewportSize({ width: 1400, height: 1000 });
  const site = page.frameLocator('iframe[title="Live preview of your site"]');

  // nothing is saved until a button is pressed, so this leaves no trace
  await page.goto("/admin/hero");
  const buttons = site.locator(".hm-actions a");
  await expect(buttons.first()).toHaveClass(/cms-draggable/);
  await buttons.nth(1).dragTo(buttons.first());
  await expect(page.getByLabel("Text of button 1")).toHaveValue("Download CV");
  await expect(buttons.first()).toHaveText("Download CV");

  await page.goto("/admin/buttons");
  const tabs = site.locator(".pj-tabs button");
  await expect(tabs.first()).toHaveClass(/cms-draggable/);
  await tabs.nth(2).dragTo(tabs.first());
  await expect(page.getByLabel("Text on the button of tab 1")).toHaveValue(
    "Thesis",
  );

  // cards on the list page move the entries, as a draft
  await page.goto("/admin/projects");
  const cards = site.locator(".pj-card");
  await expect(cards.first()).toHaveClass(/cms-draggable/);
  await cards.nth(1).dragTo(cards.first());
  const names = page.locator(".cms-editor > .cms-rows h2");
  await expect(names.nth(3)).toHaveText("DocOcto");
  await page.getByRole("button", { name: "Discard changes" }).click();
  await expect(names.nth(3)).toHaveText("Personal Study Room");
});
