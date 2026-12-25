import { expect, test } from "@playwright/test";

test("reshapes and resizes a button in the preview, then resets", async ({
  page,
}) => {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill("admin@example.com");
  await page.getByLabel("Password").fill("correct-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await page.setViewportSize({ width: 1400, height: 1000 });
  await page.goto("/admin/hero");
  const site = page.frameLocator('iframe[title="Live preview of your site"]');
  const button = site.locator(".hm-actions a").first();
  await expect(button).toHaveClass(/cms-draggable/);
  await button.click();

  await site.getByRole("button", { name: "Hexagon" }).click();
  await expect(button).toHaveCSS("clip-path", /polygon/);

  const before = (await button.boundingBox())!;
  const handle = site.getByTitle("Drag to resize");
  // hover waits until the page has stopped easing in
  await handle.hover();
  const corner = (await handle.boundingBox())!;
  await page.mouse.down();
  await page.mouse.move(corner.x + 60, corner.y + 50, { steps: 4 });
  await page.mouse.up();
  await expect
    .poll(async () => (await button.boundingBox())!.width)
    .toBeGreaterThan(before.width + 40);

  await site.getByRole("button", { name: "Rectangle" }).click();
  await site.getByRole("button", { name: "Usual size" }).click();
  await expect(button).toHaveCSS("clip-path", "none");
  await expect(button).not.toHaveAttribute("data-shape");
});
