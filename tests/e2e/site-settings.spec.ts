import { expect, test, type Page } from "@playwright/test";

const signIn = async (page: Page) => {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill("admin@example.com");
  await page.getByLabel("Password").fill("correct-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/admin$/);
};
const publish = async (page: Page) => {
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByRole("status")).toContainText("Published");
};
const preview = (page: Page) =>
  page.frameLocator('iframe[title="Live preview of your site"]');

test("adds, renames, reorders and removes menu items", async ({ page }) => {
  await signIn(page);
  await page.goto("/admin/menu");
  await page.getByRole("button", { name: "Live preview" }).click();
  const links = preview(page).locator(".nav-links a");
  await expect(links).toHaveCount(5);

  await page.getByRole("button", { name: "Add a menu item" }).click();
  await page.getByLabel("Name of menu item 6").fill("Study");
  await page.getByRole("button", { name: "Move menu item 6 up" }).click();
  await page.getByRole("button", { name: "Remove menu item 4" }).click();
  await expect(links).toHaveText([
    "Home",
    "Projects",
    "CV",
    "Study",
    "Contact",
  ]);
  await publish(page);
  await page.goto("/cv");
  const live = page.locator(".nav-links a");
  await expect(live).toHaveText(["Home", "Projects", "CV", "Study", "Contact"]);
  await expect(live.nth(3)).toHaveAttribute("href", "/#education");

  // put it back for the tests that follow
  await page.goto("/admin/menu");
  await page.getByRole("button", { name: "Remove menu item 4" }).click();
  await page.getByRole("button", { name: "Add a menu item" }).click();
  await page.getByLabel("Name of menu item 5").fill("Certificates");
  await page.getByLabel(/^Goes to .* of menu item 5$/).fill("/certificates");
  await page.getByRole("button", { name: "Move menu item 5 up" }).click();
  await publish(page);
});

test("edits contact details, page headings and theme", async ({ page }) => {
  await signIn(page);
  await page.goto("/admin/contact");
  await page.getByLabel("Email that receives messages").fill("me@example.com");
  await page.getByLabel("GitHub address (empty to hide)").fill("");
  await page.getByRole("button", { name: "Live preview" }).click();
  await expect(preview(page).locator("#ct-em")).toHaveText("me@example.com");
  await publish(page);
  await page.goto("/contact");
  await expect(page.locator("#ct-em")).toHaveText("me@example.com");
  await expect(page.locator('.ct-links a[href*="github"]')).toHaveCount(0);

  await page.goto("/admin/pages");
  await page
    .getByLabel("CV Page: heading (**words** are blue)")
    .fill("My **resume**");
  await page.getByLabel("CV Page: browser tab title").fill("Resume");
  await page.getByLabel("Theme a new visitor sees").selectOption("light");
  await publish(page);
  await page.goto("/cv");
  await expect(page).toHaveTitle("Resume");
  await expect(page.locator("#page-cv h1")).toHaveText("My resume");
  await page.evaluate(() => sessionStorage.clear());
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

  // put them back
  await page.goto("/admin/pages");
  await page
    .getByLabel("CV Page: heading (**words** are blue)")
    .fill("Curriculum **Vitae**");
  await page
    .getByLabel("CV Page: browser tab title")
    .fill("CV | Jasmin Sultana Shimu");
  await page.getByLabel("Theme a new visitor sees").selectOption("dark");
  await publish(page);
  await page.goto("/admin/contact");
  await page
    .getByLabel("Email that receives messages")
    .fill("jasmin8sultana8shimu@gmail.com");
  await page
    .getByLabel("GitHub address (empty to hide)")
    .fill("https://github.com/Shimu-I");
  await publish(page);
});
