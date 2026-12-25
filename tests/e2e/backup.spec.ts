import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

test("signed out, no admin page or backup is given out", async ({ page }) => {
  for (const path of [
    "",
    "/hero",
    "/home",
    "/projects",
    "/projects/new",
    "/certificates",
    "/menu",
    "/custom",
    "/messages",
    "/analytics",
    "/activity",
    "/backup",
  ]) {
    await page.goto("/admin" + path);
    await expect(page).toHaveURL(/\/admin\/login$/);
  }
});

test("the admin can download a backup", async ({ page }) => {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill("admin@example.com");
  await page.getByLabel("Password").fill("correct-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/admin$/);
  const download = page.waitForEvent("download");
  await page.getByRole("link", { name: "Download a backup" }).click();
  const file = await download;
  expect(file.suggestedFilename()).toMatch(/^portfolio-backup-.*\.json$/);
  const backup = JSON.parse(readFileSync(await file.path(), "utf8"));
  expect(backup.projects.length).toBeGreaterThan(0);
  expect(backup.settings).toBeDefined();

  await page.getByRole("link", { name: "Activity", exact: true }).click();
  const feed = page.locator(".cms-feed").first();
  await expect(feed).toContainText("Downloaded a backup");
  await expect(feed).toContainText("Signed in");

  await page.getByRole("link", { name: "Custom" }).click();
  await page.getByLabel("From").fill("2020-01-01");
  await page.getByLabel("To").fill("2020-01-02");
  await page.getByRole("button", { name: "Show" }).click();
  await expect(page.getByText("Nothing in this time.")).toBeVisible();
  await page.getByRole("link", { name: "Last 30 days" }).click();
  await expect(feed).toContainText("Signed in");
});
