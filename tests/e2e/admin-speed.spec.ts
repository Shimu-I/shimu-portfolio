import { expect, test, type Page } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill("admin@example.com");
  await page.getByLabel("Password").fill("correct-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/admin$/);
});

const entry = (page: Page, name: string) =>
  page
    .getByRole("navigation", { name: "Admin" })
    .getByRole("link", { name, exact: true });

// Rests the pointer on a menu entry until its page has been fetched.
async function rest(page: Page, name: string, path: string) {
  const loaded = page.waitForResponse(
    (r) =>
      new URL(r.url()).pathname === path &&
      !r.request().headers()["next-router-segment-prefetch"],
  );
  await entry(page, name).hover();
  await (await loaded).finished();
}

test("a menu entry's page is loaded before it is clicked", async ({
  page,
  context,
}) => {
  await rest(page, "Messages", "/admin/messages");
  // with no connection, only a page that is already here can open
  await context.setOffline(true);
  await entry(page, "Messages").click();
  await expect(page.getByRole("heading", { name: "Messages" })).toBeVisible();
});

test("a page kept in the browser catches up when it is old", async ({
  page,
  request,
}) => {
  await rest(page, "Messages", "/admin/messages");
  await entry(page, "Messages").click();
  await expect(page.getByRole("heading", { name: "Messages" })).toBeVisible();
  await entry(page, "Dashboard").click();
  await expect(
    page.getByRole("heading", { name: /welcome back/i }),
  ).toBeVisible();

  const sent = await request.post(
    "http://localhost:54329/rest/v1/rpc/send_message",
    {
      data: {
        p_name: "Late Visitor",
        p_email: "late@example.com",
        p_topic: "",
        p_body: "Sent while the page was kept.",
      },
    },
  );
  expect(sent.ok()).toBe(true);
  await page.clock.setFixedTime(Date.now() + 60_000);
  await entry(page, "Messages").click();
  await expect(page.getByText("Late Visitor")).toBeVisible();

  // the tests share one inbox
  const message = page.locator(".cms-message", { hasText: "Late Visitor" });
  await message.getByText("Delete", { exact: true }).click();
  await message.getByRole("button", { name: "Yes, delete for good" }).click();
  await expect(message).toHaveCount(0);
});
