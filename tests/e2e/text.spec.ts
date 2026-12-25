import { expect, test, type Page } from "@playwright/test";

const publish = async (page: Page) => {
  await page.getByRole("button", { name: "Publish", exact: true }).click();
  await expect(page.getByRole("status").first()).toContainText("Published");
};

test("edits words, size and colour from the preview", async ({ page }) => {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill("admin@example.com");
  await page.getByLabel("Password").fill("correct-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await page.setViewportSize({ width: 1400, height: 1000 });
  await page.goto("/admin/home");
  const site = page.frameLocator('iframe[title="Live preview of your site"]');
  const heading = site.locator("#education h2");
  await expect(heading).toBeAttached();
  const pick = async () => {
    await page.getByRole("button", { name: "Edit text" }).click();
    await heading.scrollIntoViewIfNeeded();
    await heading.click();
  };
  await pick();
  const words = page.getByLabel("Words", { exact: true });
  await expect(words).toHaveValue("My **Education**");
  await words.fill("My **studies**");
  await page.getByRole("button", { name: "Change words" }).click();
  await expect(heading).toHaveText("My studies");
  await page.getByRole("button", { name: "Bigger text" }).click();
  await page.locator('.cms-colour input[type="color"]').fill("#ff66aa");
  await expect(heading).toHaveCSS("zoom", "1.1");
  await expect(heading).toHaveCSS("color", "rgb(255, 102, 170)");

  // nothing changes on the site before Publish
  const visitor = await page.context().newPage();
  await visitor.goto("/");
  await expect(visitor.locator("#education h2")).toHaveText("My Education");
  await expect(visitor.locator("#education h2")).toHaveCSS("zoom", "1");

  await publish(page);
  await visitor.reload();
  await expect(visitor.locator("#education h2")).toHaveText("My studies");
  await expect(visitor.locator("#education h2")).toHaveCSS("zoom", "1.1");
  await expect(visitor.locator("#education h2")).toHaveCSS(
    "color",
    "rgb(255, 102, 170)",
  );

  // put it back
  await page.goto("/admin/home");
  await expect(heading).toHaveText("My studies");
  await pick();
  await words.fill("My **Education**");
  await page.getByRole("button", { name: "Change words" }).click();
  await page.getByRole("button", { name: "Usual style" }).click();
  await publish(page);
  await visitor.reload();
  await expect(visitor.locator("#education h2")).toHaveText("My Education");
  await expect(visitor.locator("#education h2")).toHaveCSS("zoom", "1");
});
