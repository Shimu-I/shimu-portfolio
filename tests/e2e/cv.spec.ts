import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

// The demo has three pages; one blank page tells the upload apart.
const onePage = (() => {
  const parts = [
    "<</Type/Catalog/Pages 2 0 R>>",
    "<</Type/Pages/Kids[3 0 R]/Count 1>>",
    "<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 280]>>",
  ];
  let pdf = "%PDF-1.4\n";
  const at = parts.map((body, i) => {
    const here = pdf.length;
    pdf += `${i + 1} 0 obj\n${body}\nendobj\n`;
    return here;
  });
  const xref = pdf.length;
  pdf += `xref\n0 4\n0000000000 65535 f \n`;
  for (const n of at) pdf += `${String(n).padStart(10, "0")} 00000 n \n`;
  return Buffer.from(
    `${pdf}trailer\n<</Size 4/Root 1 0 R>>\nstartxref\n${xref}\n%%EOF`,
  );
})();

test("uploads a CV: preview, publish, back to the demo", async ({ page }) => {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill("admin@example.com");
  await page.getByLabel("Password").fill("correct-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await page.goto("/admin/footer");
  await page.getByRole("link", { name: "CV file" }).click();
  await page.getByRole("button", { name: "Live preview" }).click();
  const site = page.frameLocator('iframe[title="Live preview of your site"]');
  await expect(site.locator("#cv-inner .cv-pg")).toHaveCount(3);

  const upload = page.getByLabel("Upload your CV as a PDF");
  await upload.setInputFiles({
    name: "me.pdf",
    mimeType: "application/pdf",
    buffer: onePage,
  });
  await expect(site.locator("#cv-inner .cv-pg")).toHaveCount(1);
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByRole("status")).toContainText("Published");

  const served = async () =>
    (await page.request.get("/Jasmin-Sultana-Shimu-CV.pdf")).body();
  expect(await served()).toEqual(onePage);
  await page.goto("/cv");
  await expect(page.locator("#cv-inner .cv-pg")).toHaveCount(1);

  // put it back for the tests that follow
  await page.goto("/admin/cv");
  await page.getByRole("button", { name: "Use the demo CV" }).click();
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByRole("status")).toContainText("Published");
  expect(await served()).toEqual(readFileSync("public/cv-demo.pdf"));
});
