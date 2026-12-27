import { expect, test, type Page } from "@playwright/test";

const small = (page: Page) =>
  page.getByRole("button", { name: /^View .* in full$/ });
// it is still, so its place on the screen is final
const settled = async (page: Page) => {
  const sheet = page.locator(".ce-sheet");
  await expect
    .poll(() => sheet.evaluate((el) => el.getAnimations().length))
    .toBe(0);
  return (await sheet.boundingBox())!;
};

for (const [name, width, height] of [
  ["a computer", 1370, 634],
  ["a phone", 390, 664],
] as const)
  test(`a certificate opens in full on ${name}, and closes`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/certificates");
    const full = page.getByRole("dialog");
    const thumb = (await page.locator(".ce-thumb").first().boundingBox())!;

    await small(page).first().click();
    await expect(full).toBeVisible();
    const box = await settled(page);
    expect(box.width).toBeGreaterThan(thumb.width * 2);
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(width);
    expect(box.y + box.height).toBeLessThanOrEqual(height);
    // the menu bar is above it, and still answers
    const nav = page.getByRole("navigation", { name: "Main navigation" });
    const bar = (await nav.boundingBox())!;
    expect(box.y).toBeGreaterThanOrEqual(bar.y + bar.height);
    const light = nav.getByRole("button", { name: /theme|light|dark/i });
    await light.first().click();
    await expect(full).toBeVisible();

    // a click on the certificate keeps it; the cross and empty space close it
    await page.locator(".ce-sheet").click();
    await expect(full).toBeVisible();
    await full.getByRole("button", { name: "Close" }).click();
    await expect(full).toHaveCount(0);
    await small(page).first().click();
    await settled(page);
    await page.mouse.click(width / 2, height - 6);
    await expect(full).toHaveCount(0);
    await small(page).first().click();
    await settled(page);
    await page.keyboard.press("Escape");
    await expect(full).toHaveCount(0);

    // the directory has no pictures, but opens them too
    await page.getByRole("button", { name: "Directory" }).click();
    await small(page).first().click();
    await expect(full.locator("img")).toBeVisible();
    await settled(page);
    await full.getByRole("button", { name: "Close" }).click();
    await expect(full).toHaveCount(0);
  });

test("a certificate's PDF is shown page by page", async ({ page }) => {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill("admin@example.com");
  await page.getByLabel("Password").fill("correct-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await page.goto("/admin/certificates/new");
  await page.getByLabel("Title *").fill("With a PDF");
  await page
    .locator('input[name="url__file"]')
    .setInputFiles("public/cv-demo.pdf");
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByRole("status")).toBeVisible();
  await page.goto("/certificates");
  await small(page).click();
  await expect(page.locator(".ce-sheet img")).toHaveCount(3);
  await page.getByRole("button", { name: "Close" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);

  // tidy up, so later tests see an empty site
  await page.goto("/admin/certificates");
  await page.getByRole("button", { name: "Hide" }).click();
  await page.getByRole("button", { name: "Publish changes" }).click();
  await page.getByRole("button", { name: "Delete", exact: true }).click();
  await page.getByText("Delete for good").click();
  await page.getByRole("button", { name: "Yes, remove it forever" }).click();
  await expect(page.getByText("Delete for good")).toHaveCount(0);
});
