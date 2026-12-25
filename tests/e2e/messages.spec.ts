import { expect, test } from "@playwright/test";

test("a visitor's message arrives in the inbox", async ({ page }) => {
  await page.goto("/contact");
  await page.getByLabel("Your name").fill("Visitor");
  await page.getByLabel("Your email").fill("visitor@example.com");
  await page.locator("#ct-m").fill("I liked your projects.");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.locator("#ct-fb")).toContainText("Message sent");

  await page.goto("/admin/messages");
  await expect(page).toHaveURL(/login/);
  await page.getByLabel("Email").fill("admin@example.com");
  await page.getByLabel("Password").fill("correct-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await page.getByRole("link", { name: "Manage Messages" }).click();
  const message = page.locator(".cms-message").first();
  await expect(message).toContainText("I liked your projects.");
  await expect(message).toContainText("Research Collaboration · New");
  await message.getByRole("button", { name: "Mark as read" }).click();
  await expect(
    message.getByRole("button", { name: "Mark as unread" }),
  ).toBeVisible();
  await message.getByText("Delete", { exact: true }).click();
  await message.getByRole("button", { name: "Yes, delete for good" }).click();
  await expect(page.locator(".cms-message")).toHaveCount(0);
});
