import { expect, test } from "@playwright/test";

// the balls that visitors make; 1 and 2 are the snowman that is always there
const rolled = '[data-ball]:not([data-ball="1"], [data-ball="2"])';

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
  // one small snowman is there from the start, made of balls 1 and 2
  const snowmen = page.locator("[data-stack]:has(.snowman-eyes)");
  await expect(snowmen).toHaveCount(1);
  const balls = page.locator(rolled);
  await expect(balls).toHaveCount(0);

  const drag = async (from: number[], to: number[]) => {
    await page.mouse.move(from[0], from[1]);
    await page.mouse.down();
    await page.mouse.move(to[0], to[1], { steps: 12 });
    await page.mouse.up();
    await expect(page.locator(".footer-balls.holding")).toHaveCount(0);
  };
  const size = (n: number) =>
    balls.nth(n).locator("circle").first().boundingBox();
  const middle = async (n: number) => {
    const b = (await size(n))!;
    return [b.x + b.width / 2, b.y + b.height / 2];
  };
  // pressing the snow and moving along rolls a ball that grows
  const y = page.viewportSize()!.height - 3;
  await drag([200, y], [400, y]);
  await expect(balls).toHaveCount(1);
  expect((await size(0))!.width).toBeGreaterThan(20);
  await drag([600, y], [750, y]);
  await drag([900, y], [990, y]);
  await expect(balls).toHaveCount(3);
  await expect(snowmen).toHaveCount(1);

  const base = await middle(0);
  // the second ball onto the first: arms and a face
  await drag(await middle(1), [base[0] + 4, base[1] - 60]);
  await expect(snowmen).toHaveCount(2);
  // the third, now drawn last, adds a scarf
  await drag(await middle(2), [base[0] - 3, base[1] - 90]);
  await expect(page.locator('[data-stack="3"] .snowman-part')).toHaveCount(3);

  // a fourth is one too many: the snowman falls apart and its balls
  // melt into the snow, so only the one from the start is left
  await drag([700, y], [860, y]);
  await expect(balls).toHaveCount(4);
  await drag(await middle(3), [base[0] + 2, base[1] - 110]);
  await expect(page.locator('[data-stack="3"]')).toHaveCount(0);
  await expect(balls).toHaveCount(0);
  await expect(snowmen).toHaveCount(1);
});

test("moving the mouse through the snow rolls a ball without pressing", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(() =>
    scrollTo({ top: document.body.scrollHeight, behavior: "instant" }),
  );
  // the snowman appears when the snow's script has started
  await expect(page.locator(".snowman-eyes")).toBeVisible();
  const y = page.viewportSize()!.height - 5;
  await page.mouse.move(600, y - 60);
  for (let x = 600; x <= 780; x += 6) {
    await page.mouse.move(x, y);
    await page.waitForTimeout(8);
  }
  const ball = page.locator(rolled);
  await expect(ball).toHaveCount(1);
  // leaving the snow leaves the ball there
  await page.mouse.move(790, y - 80);
  await page.waitForTimeout(600);
  const box = (await ball.locator("circle").first().boundingBox())!;
  expect(box.width).toBeGreaterThan(18);
  expect(box.x).toBeGreaterThan(700);
  await page.mouse.move(300, y - 120);
  expect((await ball.locator("circle").first().boundingBox())!.x).toBe(box.x);

  // a second ball, picked up with one click and put on the first with another
  await page.mouse.move(850, y - 60);
  for (let x = 850; x <= 1000; x += 6) {
    await page.mouse.move(x, y);
    await page.waitForTimeout(8);
  }
  await page.mouse.move(1010, y - 80);
  await expect(ball).toHaveCount(2);
  await page.waitForTimeout(600);
  const second = (await ball.nth(1).locator("circle").first().boundingBox())!;
  await page.mouse.click(second.x + 10, second.y + 6);
  await expect(page.locator(".footer-balls.holding")).toHaveCount(1);
  await page.mouse.move(box.x + box.width / 2, box.y - 25, { steps: 10 });
  await page.waitForTimeout(400);
  await page.mouse.down();
  await page.mouse.up();
  await expect(page.locator('[data-stack="2"] .snowman-eyes')).toHaveCount(2);
});
