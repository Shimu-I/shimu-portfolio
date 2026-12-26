import { expect, test } from "@playwright/test";

// the test browser calls itself headless, which is not counted
test.use({
  userAgent:
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36",
});

test("visits and clicks show up in analytics, but not the owner's", async ({
  page,
  request,
}) => {
  const hit = (kind: string) =>
    page.waitForRequest(
      (r) =>
        r.url().endsWith("/api/hit") &&
        (r.postData() ?? "").includes(`"kind":"${kind}"`),
    );
  let sent = hit("view");
  const scrolled = hit("scroll");
  await page.goto("/projects");
  await sent;
  // a short visit still counts as scrolled once the page has settled
  await scrolled;
  sent = hit("click");
  await page.getByRole("button", { name: "Research Projects" }).click();
  await sent;
  await page.goto("/cv");
  sent = hit("cv");
  await page.getByRole("button", { name: "Download PDF" }).click();
  await sent;

  await page.goto("/admin/analytics");
  await expect(page).toHaveURL(/login/);
  await page.getByLabel("Email").fill("admin@example.com");
  await page.getByLabel("Password").fill("correct-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await page.getByRole("link", { name: "Manage Analytics" }).click();
  await expect(
    page.getByRole("region", { name: "Pages Viewed" }),
  ).toContainText("/projects");
  await expect(page.locator(".cms-tiles > div").nth(4)).toContainText("1");
  await expect(
    page.getByRole("region", { name: "Other Buttons And Links" }),
  ).toContainText("Research Projects");
  await page.getByRole("link", { name: "Today" }).click();
  await expect(page.getByRole("heading", { name: /By Hour/ })).toBeVisible();

  // the README's badge shows the same count
  const badge = async () => (await request.get("/api/views")).json();
  const before = await badge();
  expect(before).toMatchObject({ schemaVersion: 1, label: "portfolio views" });
  expect(Number(before.message)).toBeGreaterThanOrEqual(2);

  const visits = await (await request.get("/api/visits")).json();
  expect(visits.label).toBe("portfolio visits");
  expect(Number(visits.message)).toBeGreaterThanOrEqual(1);
  expect(Number(visits.message)).toBeLessThan(Number(before.message));

  // signed in: visiting the site sends nothing, even after signing out
  let mine = 0;
  page.on("request", (r) => r.url().endsWith("/api/hit") && mine++);
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/login/);
  await page.goto("/contact");
  await page.waitForLoadState("networkidle");
  expect(mine).toBe(0);
  expect((await badge()).message).toBe(before.message);
});
