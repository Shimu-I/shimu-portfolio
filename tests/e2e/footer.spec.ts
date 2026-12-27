import { expect, test, type Page } from "@playwright/test";

// the balls that visitors make; 1 and 2 are the snowman that is always there
const rolled = '[data-ball]:not([data-ball="1"], [data-ball="2"])';

const signIn = async (page: Page) => {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill("admin@example.com");
  await page.getByLabel("Password").fill("correct-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/admin$/);
};

test("edits the footer: preview, draft, publish on every page", async ({
  page,
}) => {
  await signIn(page);
  await page.getByRole("link", { name: "Manage Site Settings" }).click();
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

test("snow lies in the footer of every page, and adds no height", async ({
  page,
}) => {
  const footer = page.getByRole("contentinfo");
  const snow = page.locator(".footer-snow");
  for (const path of ["/", "/projects", "/cv", "/certificates", "/contact"]) {
    await page.goto(path);
    await expect(snow).toBeVisible();
    await expect(page.locator(".snowman-eyes")).toHaveCount(1);
    const height = (await footer.boundingBox())!.height;
    await page.evaluate(() => (document.documentElement.dataset.snow = "off"));
    await expect(snow).toBeHidden();
    expect((await footer.boundingBox())!.height).toBe(height);
  }
});

test("the admin chooses which pages have snow in the footer", async ({
  page,
}) => {
  await signIn(page);
  await page.goto("/admin/footer");
  const choice = (name: string) =>
    page.getByRole("checkbox", { name, exact: true });
  const publish = async () => {
    await page.getByRole("button", { name: "Publish" }).click();
    await expect(page.getByRole("status")).toContainText("Published");
  };
  await expect(choice("Home")).toBeChecked();
  await choice("CV").uncheck();
  await publish();
  const snow = page.locator(".footer-snow");
  await page.goto("/cv");
  await expect(page.getByRole("contentinfo")).toBeVisible();
  await expect(snow).toHaveCount(0);
  // going to another page from there brings it back
  await page.getByRole("link", { name: "Projects" }).first().click();
  await expect(page).toHaveURL(/projects$/);
  await expect(snow).toHaveCount(1);

  await page.goto("/admin/footer");
  await expect(choice("CV")).not.toBeChecked();
  await page.getByRole("button", { name: "Live preview" }).click();
  const site = page.frameLocator('iframe[title="Live preview of your site"]');
  await expect(site.locator(".footer-snow")).toHaveCount(1);
  await page.getByRole("button", { name: "No pages" }).click();
  await expect(choice("Home")).not.toBeChecked();
  await expect(site.locator(".footer-snow")).toHaveCount(0);

  // put it back for the tests that follow
  await page.getByRole("button", { name: "All pages" }).click();
  await publish();
  await page.goto("/cv");
  await expect(snow).toHaveCount(1);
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
  await drag([800, y], [880, y]);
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
  await drag([440, y], [560, y]);
  await expect(balls).toHaveCount(4);
  await drag(await middle(3), [base[0] + 2, base[1] - 110]);
  await expect(page.locator('[data-stack="3"]')).toHaveCount(0);
  await expect(balls).toHaveCount(0);
  await expect(snowmen).toHaveCount(1);
});

test("the mouse sweeps the snow away; a click picks a ball up", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(() =>
    scrollTo({ top: document.body.scrollHeight, behavior: "instant" }),
  );
  // the snowman appears when the snow's script has started
  await expect(page.locator(".snowman-eyes")).toBeVisible();
  const ball = page.locator(rolled);
  const y = page.viewportSize()!.height - 5;
  const height = (x: number) =>
    page
      .locator(".footer-drift > path")
      .first()
      .evaluate((path: SVGPathElement, at) => {
        // the outline has a point every few px
        const points = [
          ...path.getAttribute("d")!.matchAll(/L([\d.]+) ([\d.]+)/g),
        ];
        const near = points.find((p) => Number(p[1]) >= at)!;
        return 100 - Number(near[2]);
      }, x);
  const sweep = async (from: number, to: number) => {
    for (let x = from; x <= to; x += 6) {
      await page.mouse.move(x, y);
      await page.waitForTimeout(8);
    }
    await page.mouse.move(to + 10, y - 80);
  };

  // passing through without pressing brushes the top off, leaves most of the
  // pile and makes no ball
  const before = await height(700);
  expect(before).toBeGreaterThan(20);
  await page.mouse.move(640, y - 60);
  await sweep(640, 760);
  const after = await height(700);
  expect(after).toBeLessThan(before * 0.85);
  expect(after).toBeGreaterThan(before * 0.5);
  // and it is soon back
  await expect.poll(() => height(700)).toBeGreaterThan(before - 1);
  await expect(ball).toHaveCount(0);

  // pressing and moving along does make one
  await page.mouse.move(790, y - 60);
  await page.mouse.move(790, y);
  await page.mouse.down();
  await page.mouse.move(900, y, { steps: 15 });
  await page.mouse.up();
  await expect(page.locator(".footer-balls.holding")).toHaveCount(0);
  await expect(ball).toHaveCount(1);

  // picked up with one click and put on the snowman with another
  const box = (await ball.locator("circle").first().boundingBox())!;
  await page.mouse.click(box.x + 10, box.y + 6);
  await expect(page.locator(".footer-balls.holding")).toHaveCount(1);
  const snowman = (await page.locator(".snowman-eyes").boundingBox())!;
  await page.mouse.move(snowman.x + 5, snowman.y - 35, { steps: 10 });
  await page.waitForTimeout(400);
  await page.mouse.down();
  await page.mouse.up();
  await expect(page.locator('[data-stack="3"] .snowman-eyes')).toHaveCount(1);
});

test("a snowball keeps growing while it is rolled", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() =>
    scrollTo({ top: document.body.scrollHeight, behavior: "instant" }),
  );
  await expect(page.locator(".snowman-eyes")).toBeVisible();
  const y = page.viewportSize()!.height - 5;
  const ball = page.locator(rolled).locator("circle").first();
  const roll = async (to: number) => {
    await page.mouse.move(to, y, { steps: 15 });
    await page.waitForTimeout(400);
    return (await ball.boundingBox())!.width;
  };
  await page.mouse.move(150, y);
  await page.mouse.down();
  const small = await roll(250);
  const larger = await roll(450);
  expect(larger).toBeGreaterThan(small * 1.4);
  expect(await roll(850)).toBeGreaterThan(62);

  // lifted far above the footer, it stays inside
  const top = (await page.getByRole("contentinfo").boundingBox())!.y;
  await page.mouse.move(700, 20, { steps: 10 });
  await page.waitForTimeout(500);
  expect((await ball.boundingBox())!.y).toBeGreaterThanOrEqual(top);
  await page.mouse.up();
});

test("the snow that flies up stays inside the footer", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() =>
    scrollTo({ top: document.body.scrollHeight, behavior: "instant" }),
  );
  await expect(page.locator(".snowman-eyes")).toBeVisible();
  const footer = (await page.getByRole("contentinfo").boundingBox())!;
  const y = page.viewportSize()!.height - 10;
  let seen = 0;
  for (let x = 200; x < 700; x += 20) {
    await page.mouse.move(x, y);
    // found and measured in one go: a moment later some have landed and are
    // gone, and would measure as 0
    const tops = await page.evaluate(() =>
      Array.from(
        document.querySelectorAll(".footer-crumbs path"),
        (c) => c.getBoundingClientRect().top,
      ),
    );
    seen = Math.max(seen, tops.length);
    // they come out of the snow, in the lower half
    for (const top of tops)
      expect(top).toBeGreaterThan(footer.y + footer.height / 3);
  }
  expect(seen).toBeGreaterThan(5);
});

test("a snowball left alone melts into the snow", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() =>
    scrollTo({ top: document.body.scrollHeight, behavior: "instant" }),
  );
  await expect(page.locator(".snowman-eyes")).toBeVisible();
  const y = page.viewportSize()!.height - 5;
  await page.mouse.move(200, y);
  await page.mouse.down();
  await page.mouse.move(400, y, { steps: 15 });
  await page.mouse.up();
  await expect(page.locator(".footer-balls.holding")).toHaveCount(0);
  await expect(page.locator(rolled)).toHaveCount(1);
  await page.waitForTimeout(7000);
  await expect(page.locator(rolled)).toHaveCount(1);
  await expect(page.locator(rolled)).toHaveCount(0, { timeout: 12000 });
  // the snowman is still there
  await expect(page.locator(".snowman-eyes")).toHaveCount(1);
});
