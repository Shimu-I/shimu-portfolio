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

test("snow lies in the Home footer only, and adds no height", async ({
  page,
}) => {
  await page.goto("/");
  const footer = page.getByRole("contentinfo");
  const snow = page.locator(".footer-snow");
  await expect(snow).toBeVisible();
  const height = (await footer.boundingBox())!.height;
  await page.evaluate(() => (document.documentElement.dataset.snow = "off"));
  await expect(snow).toBeHidden();
  expect((await footer.boundingBox())!.height).toBe(height);
  await page.goto("/projects");
  await expect(footer).toBeVisible();
  await expect(snow).toHaveCount(0);
});

test("snowballs are rolled out of the snow and stacked into a snowman", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(() =>
    scrollTo({ top: document.body.scrollHeight, behavior: "instant" }),
  );
  const balls = page.locator("[data-ball]");
  const snowman = page.locator(".snowman-part");
  await expect(balls).toHaveCount(3);
  await expect(snowman).toHaveCount(0);

  const drag = async (from: number[], to: number[]) => {
    await page.mouse.move(from[0], from[1]);
    await page.mouse.down();
    await page.mouse.move(to[0], to[1], { steps: 12 });
    await page.mouse.up();
  };
  const middle = async (n: number) => {
    const b = (await balls.nth(n).locator("circle").first().boundingBox())!;
    return [b.x + b.width / 2, b.y + b.height / 2];
  };
  const base = await middle(0);
  // the second ball onto the first: a head and arms
  await drag(await middle(1), [base[0] + 4, base[1] - 60]);
  await expect(page.locator('[data-stack="2"] .snowman-part')).toHaveCount(2);
  // the third makes it a snowman of three; the loose one is now drawn last
  await drag(await middle(2), [base[0] - 3, base[1] - 90]);
  await expect(page.locator('[data-stack="3"] .snowman-part')).toHaveCount(2);

  // pressing the snow and moving along rolls a new, growing ball
  const y = page.viewportSize()!.height - 3;
  await drag([700, y], [900, y]);
  await expect(balls).toHaveCount(4);
  const rolled = (await balls.last().locator("circle").first().boundingBox())!;
  expect(rolled.width).toBeGreaterThan(20);
});
