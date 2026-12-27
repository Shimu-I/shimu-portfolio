import { expect, test } from "@playwright/test";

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
    expect(box.height).toBeGreaterThanOrEqual(44);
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
