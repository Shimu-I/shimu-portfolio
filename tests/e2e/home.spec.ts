import { expect, test } from "@playwright/test";

test("edits the home sections: preview, publish, put back", async ({
  page,
}) => {
  // tall enough to drag between sections without scrolling
  await page.setViewportSize({ width: 1400, height: 3200 });
  await page.goto("/admin/home");
  await expect(page).toHaveURL(/\/admin\/login$/);
  await page.getByLabel("Email").fill("admin@example.com");
  await page.getByLabel("Password").fill("correct-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await page.goto("/admin/home");

  await page.getByRole("button", { name: "Live preview" }).click();
  const site = page.frameLocator('iframe[title="Live preview of your site"]');
  await page.getByText("Section order and headings").click();
  // drag Reference to the top, and hide the YouTube channels
  await page
    .getByTitle("Drag section 5")
    .dragTo(page.getByLabel("Small label of section 1"));
  await page.getByLabel("Shown of section 6").selectOption("no");
  await expect(site.locator(".hm-section").first()).toHaveId("reference");
  await expect(site.locator("#interests")).toHaveCount(0);

  await page.getByText("Experience, newest first").click();
  await page.getByRole("button", { name: "Add a job" }).click();
  await page.getByLabel("Role of job 4").fill("Lab Assistant");
  await expect(site.locator(".jn-card")).toHaveCount(4);

  await page.getByText("Tool groups").click();
  await page
    .getByLabel("Tools, separated by commas of group 8")
    .fill("Figma, Blender");
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByRole("status")).toContainText("Published");

  await page.goto("/");
  await expect(page.locator(".hm-section").first()).toHaveId("reference");
  await expect(page.locator(".jn-card")).toHaveCount(4);
  await page.getByRole("button", { name: "Design", exact: true }).click();
  await expect(page.locator(".tk-logos li")).toHaveText([/Figma/, /Blender/]);

  // put it back for the tests that follow
  await page.goto("/admin/home");
  await page.getByRole("button", { name: "Use this version" }).first().click();
  await expect(page.locator(".cms-note").first()).toContainText("Earlier");
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByRole("status")).toContainText("Published");
  await page.goto("/");
  await expect(page.locator(".hm-section").first()).toHaveId("education");
  await expect(page.locator(".jn-card")).toHaveCount(3);
});
