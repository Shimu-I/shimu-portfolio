import { expect, test, type Page } from "@playwright/test";

async function signIn(page: Page, email: string, password: string) {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
}

test("a logged-out visitor is sent to the login page", async ({ page }) => {
  const response = await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login$/);
  await expect(page.getByRole("button", { name: "Sign in" })).toBeVisible();
  expect(response!.headers()["x-robots-tag"]).toContain("noindex");
  expect(response!.headers()["cache-control"]).toContain("no-store");
  // the public menu bar and footer are not shown here
  await expect(page.getByRole("navigation")).toHaveCount(0);
  await expect(page.getByRole("contentinfo")).toHaveCount(0);
});

test("a made-up session cookie does not open the admin", async ({
  page,
  context,
}) => {
  const session = {
    access_token: "a.b.c",
    refresh_token: "x",
    token_type: "bearer",
    expires_at: Math.floor(Date.now() / 1000) + 3600,
    user: { id: "00000000-0000-4000-8000-00000000000a" },
  };
  await context.addCookies([
    {
      name: "sb-localhost-auth-token",
      value:
        "base64-" + Buffer.from(JSON.stringify(session)).toString("base64url"),
      url: "http://localhost:3000",
    },
  ]);
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login$/);
});

test("a wrong password and a non-admin account are refused", async ({
  page,
}) => {
  await signIn(page, "admin@example.com", "wrong");
  await expect(page.locator(".cms-error")).toHaveText(
    "That email or password is not right.",
  );
  await signIn(page, "stranger@example.com", "correct-password");
  await expect(page.locator(".cms-error")).toHaveText(
    "This account cannot open the admin area.",
  );
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login$/);
});

test("the admin can sign in and out", async ({ page, context }) => {
  await signIn(page, "admin@example.com", "correct-password");
  await expect(page).toHaveURL(/\/admin$/);
  await expect(page.getByText("Signed in as admin@example.com")).toBeVisible();
  const session = (await context.cookies()).filter((c) =>
    c.name.includes("auth-token"),
  );
  expect(session.length).toBeGreaterThan(0);
  for (const c of session) {
    expect(c.httpOnly).toBe(true);
    expect(c.secure).toBe(true);
  }
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/admin\/login$/);
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login$/);
});

// Ad blockers hide elements with class names such as "ad-panel".
test("no admin class name looks like an advert", async ({ page }) => {
  const names = () =>
    page.evaluate(() =>
      Array.from(document.querySelectorAll("body [class]")).flatMap((el) =>
        Array.from(el.classList),
      ),
    );
  await page.goto("/admin/login");
  const found = await names();
  await signIn(page, "admin@example.com", "correct-password");
  await expect(page).toHaveURL(/\/admin$/);
  found.push(...(await names()));
  expect(found.length).toBeGreaterThan(0);
  expect(found.filter((n) => /^ads?($|[-_])/i.test(n))).toEqual([]);
});
