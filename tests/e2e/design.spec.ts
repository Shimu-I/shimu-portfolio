import { expect, test } from "@playwright/test";

test("designs phones and computers apart, from the admin", async ({ page }) => {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill("admin@example.com");
  await page.getByLabel("Password").fill("correct-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await page.setViewportSize({ width: 1400, height: 1000 });
  await page.goto("/admin/design");
  await page.getByRole("button", { name: "Contact", exact: true }).click();
  await page.getByRole("button", { name: "Phone", exact: true }).click();
  const site = page.frameLocator('iframe[title="Live preview of your site"]');
  const status = site.locator(".ct-status");
  const heading = site.locator(".ct-left h2");
  const publish = async () => {
    const button = page.getByRole("button", { name: "Publish design" });
    await button.click();
    // it leaves once everything is on the site
    await expect(button).toBeHidden();
  };
  const slide = (label: string, to: number) =>
    page.getByRole("slider", { name: label, exact: true }).fill(String(to));

  // smaller heading, then the whole panel through the box around it
  await expect(async () => {
    await heading.click();
    await expect(page.locator(".cms-textbox b")).toHaveText("Heading", {
      timeout: 1000,
    });
  }).toPass();
  await slide("Size", 80);
  await expect(heading).toHaveCSS("zoom", "0.8");
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  await expect(heading).toHaveCSS("zoom", "1");
  await page.getByRole("button", { name: "Redo", exact: true }).click();
  await expect(heading).toHaveCSS("zoom", "0.8");

  // a design look, and the handle that makes it smaller
  await page.getByRole("button", { name: "Design", exact: true }).click();
  await page.getByRole("button", { name: "Outline", exact: true }).click();
  await expect(heading).toHaveCSS("border-top-style", "solid");
  const grip = site.getByTitle("Drag to make it bigger or smaller");
  await grip.hover();
  const from = (await grip.boundingBox())!;
  await page.mouse.down();
  await page.mouse.move(from.x - 90, from.y - 60, { steps: 4 });
  await page.mouse.up();
  await expect(heading).not.toHaveCSS("zoom", "0.8");
  await page.getByRole("button", { name: "Size", exact: true }).click();
  await slide("Size", 95);

  await page.getByRole("button", { name: "Pick the box around it" }).click();
  await expect(site.locator(".ct-left")).toHaveClass(/cms-picked/);

  // a hidden part stays faintly in sight while editing
  await status.click();
  await page.getByRole("button", { name: "Show", exact: true }).click();
  await page.getByRole("button", { name: "Hide on phones" }).click();
  await expect(status).toHaveCSS("opacity", "0.25");

  // the other pages can be looked at without losing the changes
  await page.getByRole("button", { name: "Certificates", exact: true }).click();
  await expect(site.locator(".ce-stats")).toBeVisible();

  // the whole phone: a slider and a menu
  await page.getByRole("button", { name: "Whole page" }).click();
  await page.getByText("Menu bar", { exact: true }).click();
  await slide("Height", 60);
  await page
    .getByRole("combobox", { name: "Menu opens as" })
    .selectOption("Whole screen");
  await page.getByRole("button", { name: "Pick and edit" }).click();
  await site.getByRole("button", { name: "Open menu" }).click();
  await expect(site.locator(".mobile-nav")).toHaveCSS("top", "0px");
  await page.getByText("Titles and text", { exact: true }).click();
  await slide("Titles", 34);

  // the computer has its own values, and the colours are shared
  await page.getByRole("button", { name: "Desktop", exact: true }).click();
  await page.getByText("Titles and text", { exact: true }).click();
  await slide("Titles", 60);
  await page.getByRole("button", { name: "Colours and fonts" }).click();
  await page.getByLabel("Dark theme background").fill("#201030");
  await publish();

  const visitor = await page.context().newPage();
  await visitor.setViewportSize({ width: 390, height: 844 });
  await visitor.goto("/contact");
  await expect(visitor.locator(".ct-status")).toBeHidden();
  await expect(visitor.locator(".ct-left h2")).toHaveCSS("zoom", "0.95");
  await expect(visitor.locator(".nav-inner")).toHaveCSS("height", "60px");
  await expect(visitor.locator("h1")).toHaveCSS("font-size", "34px");
  await visitor.setViewportSize({ width: 1280, height: 800 });
  await expect(visitor.locator(".ct-status")).toBeVisible();
  await expect(visitor.locator(".ct-left h2")).toHaveCSS("zoom", "1");
  await expect(visitor.locator("h1")).toHaveCSS("font-size", "60px");
  await expect(visitor.locator("body")).toHaveCSS(
    "background-color",
    "rgb(32, 16, 48)",
  );

  // put it back
  await page.getByRole("button", { name: "Reset all of these" }).click();
  await page.getByRole("button", { name: "Phone", exact: true }).click();
  await page.getByRole("button", { name: "Reset all of these" }).click();
  await publish();
  await visitor.setViewportSize({ width: 390, height: 844 });
  await visitor.reload();
  await expect(visitor.locator(".ct-status")).toBeVisible();
  await expect(visitor.locator(".nav-inner")).toHaveCSS("height", "48px");
});

test("every page in the phone design ends with the footer and its snow", async ({
  page,
}) => {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill("admin@example.com");
  await page.getByLabel("Password").fill("correct-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await page.goto("/admin/design");
  await page.getByRole("button", { name: "Phone", exact: true }).click();
  const site = page.frameLocator('iframe[title="Live preview of your site"]');
  for (const name of ["Home", "Projects", "Certificates", "CV", "Contact"]) {
    await page.getByRole("button", { name, exact: true }).click();
    await expect(page.locator("iframe")).toHaveAttribute(
      "src",
      new RegExp(`/${name.toLowerCase()}/preview`),
    );
    await expect(site.locator("path.footer-snow-ground")).toBeVisible();
  }
});
