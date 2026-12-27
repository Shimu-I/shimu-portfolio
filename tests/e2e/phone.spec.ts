import { expect, test, type Page } from "@playwright/test";

test.use({
  viewport: { width: 390, height: 664 },
  hasTouch: true,
  isMobile: true,
});

test("a phone shows the buttons on the first screen of Home", async ({
  page,
}) => {
  await page.goto("/");
  for (const button of await page.locator(".hm-actions .hm-button").all()) {
    const box = (await button.boundingBox())!;
    expect(box.height).toBeGreaterThanOrEqual(40);
    expect(box.y + box.height).toBeLessThanOrEqual(664);
  }
});

test("filters take one row on a phone, and can be swiped", async ({ page }) => {
  await page.goto("/certificates");
  const row = page.locator(".ce-chips");
  expect((await row.boundingBox())!.height).toBeLessThan(70);
  await page.getByRole("button", { name: "AI & LLMs" }).tap();
  await expect(page.getByRole("button", { name: "AI & LLMs" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  const wide = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(wide).toBe(390);
});

test("animations stand still while they are out of sight", async ({ page }) => {
  await page.goto("/");
  const running = () =>
    page.evaluate(
      () =>
        document
          .getAnimations()
          .filter(
            (a) =>
              a.playState === "running" &&
              (a as CSSAnimation).animationName === "ac-tail",
          ).length,
    );
  await expect.poll(running).toBe(0);
  await page.locator(".ac-list").scrollIntoViewIfNeeded();
  await expect.poll(running).toBeGreaterThan(0);
});

test("the CV address never names another site", async ({ request }) => {
  const answer = await request.get("/Jasmin-Sultana-Shimu-CV.pdf", {
    maxRedirects: 0,
  });
  expect(answer.status()).toBe(307);
  expect(answer.headers().location).toBe("/cv-demo.pdf");
});

test("the menu opens as a second bar, like the website's, and closes", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).tap();
  const panel = page.locator(".mobile-nav");
  await expect(panel).toBeVisible();
  expect((await panel.boundingBox())!.height).toBeLessThan(130);
  await page.getByRole("button", { name: "Close menu" }).tap();
  await expect(panel).toBeHidden();
});

test("the browser itself moves the snow on a phone", async ({ page }) => {
  await page.goto("/");
  const flakes = page.locator(".hm-snow img");
  await expect.poll(() => flakes.count()).toBeGreaterThan(3);
  const top = () =>
    flakes.first().evaluate((f) => f.getBoundingClientRect().top);
  const before = await top();
  await expect.poll(top).not.toBe(before);
  await page.getByRole("button", { name: "Falling snow" }).tap();
  await expect(flakes.first()).toBeHidden();
});

test("the snow in the footer shows on a phone, also when none falls", async ({
  page,
}) => {
  await page.goto("/");
  const ground = page.locator("path.footer-snow-ground");
  const snowman = page.locator(".snowman-eyes");
  await expect(ground).toBeVisible();
  expect((await ground.boundingBox())!.height).toBeGreaterThan(15);
  await page.getByRole("button", { name: "Falling snow" }).tap();
  await expect(page.locator(".footer-snow")).toBeHidden();
  await page.reload();
  await expect(page.locator(".footer-snow")).toBeHidden();
  await expect(ground).toBeVisible();
  await expect(snowman).toBeVisible();
});

test("a tapped snowflake melts into ice dust", async ({ page }) => {
  await page.goto("/");
  const flakes = page.locator(".hm-snow img");
  await expect.poll(() => flakes.count()).toBeGreaterThan(3);
  // where a flake is now, away from anything that can be tapped
  await expect(async () => {
    const at = await flakes.evaluateAll((all) =>
      all
        .map((f) => f.getBoundingClientRect())
        .map((r) => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 }))
        .find(
          ({ x, y }) =>
            x > 5 &&
            x < innerWidth - 5 &&
            y > 70 &&
            y < innerHeight - 20 &&
            !document.elementFromPoint(x, y)?.closest("a, button"),
        ),
    );
    await page.touchscreen.tap(at!.x, at!.y);
    await expect(page.locator(".hm-dust")).toHaveCount(14, { timeout: 500 });
  }).toPass();
  // it fades where it was tapped, and does not slide away
  const slid = await flakes.evaluateAll((all) => {
    const flake = all.find((f) => f.getAnimations().length > 1)!;
    const [, ...melt] = flake.getAnimations();
    flake.getAnimations().forEach((a) => a.pause());
    const middle = (ms: number) => {
      melt.forEach((a) => (a.currentTime = ms));
      const r = flake.getBoundingClientRect();
      return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
    };
    const from = middle(0);
    const to = middle(1200);
    return Math.hypot(to.x - from.x, to.y - from.y);
  });
  expect(slid).toBeLessThan(1);
  await expect(page.locator(".hm-dust")).toHaveCount(0);
});

// Fingers on the snow in the footer. The ball numbers 1 and 2 are the snowman
// that is always there.
const snow = async (page: Page) => {
  await page.goto("/");
  const snowmen = page.locator("[data-stack]:has(.snowman-eyes)");
  await page.locator("footer").scrollIntoViewIfNeeded();
  await page.evaluate(() =>
    scrollTo({ top: document.body.scrollHeight, behavior: "instant" }),
  );
  await expect(snowmen).toHaveCount(1);
  const screen = await page.context().newCDPSession(page);
  const touch = (type: string, at?: number[]) =>
    screen.send("Input.dispatchTouchEvent", {
      type: type as "touchStart",
      touchPoints: at ? [{ x: at[0], y: at[1] }] : [],
    });
  const settled = () =>
    expect(page.locator(".footer-balls.holding")).toHaveCount(0);
  const drag = async (from: number[], to: number[]) => {
    await touch("touchStart", from);
    for (let i = 1; i <= 12; i++)
      await touch(
        "touchMove",
        from.map((v, n) => v + ((to[n] - v) * i) / 12),
      );
    await touch("touchEnd");
    await settled();
  };
  const tap = async (at: number[]) => {
    await touch("touchStart", at);
    // fingers tremble
    await touch("touchMove", [at[0] + 4, at[1] - 3]);
    await touch("touchEnd");
  };
  const middle = async (n: number) => {
    const ball = page.locator(
      `[data-ball]:not([data-ball="1"], [data-ball="2"]) >> nth=${n}`,
    );
    const b = (await ball.locator("circle").first().boundingBox())!;
    return [b.x + b.width / 2, b.y + b.height / 2];
  };
  // two balls, rolled out of the snow
  await drag([30, 652], [130, 652]);
  await drag([260, 652], [200, 652]);
  await expect(page.locator('[data-stack="1"]')).toHaveCount(2);
  return { snowmen, drag, tap, middle, settled };
};

test("a snowman is made on a phone by dragging", async ({ page }) => {
  const { snowmen, drag, middle } = await snow(page);
  const [x, y] = await middle(1);
  const base = await middle(0);
  // taken beside its edge, and let go only just above the other
  await drag([x + 18, y - 12], [base[0] + 6, base[1] - 22]);
  await expect(snowmen).toHaveCount(2);
});

test("a snowman is made on a phone with taps", async ({ page }) => {
  const { snowmen, tap, middle, settled } = await snow(page);
  const base = await middle(0);
  await tap(await middle(1));
  await expect(page.locator(".footer-balls.holding")).toHaveCount(1);
  // it waits in the air until the next tap says where it goes
  await tap(base);
  await settled();
  await expect(snowmen).toHaveCount(2);
});
