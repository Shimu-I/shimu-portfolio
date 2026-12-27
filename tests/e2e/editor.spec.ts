import { expect, test, type Page } from "@playwright/test";

async function signIn(page: Page) {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill("admin@example.com");
  await page.getByLabel("Password").fill("correct-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/admin$/);
}

async function add(page: Page, title: string, button: string) {
  await page.goto("/admin/certificates/new");
  await page.getByLabel("Title *").fill(title);
  await page.getByRole("button", { name: button, exact: true }).click();
  await expect(page.getByRole("status")).toBeVisible();
}

test("the editor pages need a login", async ({ page }) => {
  for (const path of ["", "/new", "/preview"]) {
    await page.goto(`/admin/certificates${path}`);
    await expect(page).toHaveURL(/\/admin\/login$/);
  }
});

test("adds, edits, reorders, hides, deletes and restores", async ({ page }) => {
  await signIn(page);
  await add(page, "First", "Publish");
  await add(page, "Second", "Save draft");

  // a change to a visible entry stays private until published
  await page.goto("/admin/certificates");
  const rows = page.locator(".cms-editor > .cms-rows > li");
  await expect(rows.locator("h2")).toHaveText(["Second", "First"]);
  await rows.nth(1).getByRole("link", { name: "Edit" }).click();
  await page.getByLabel("Title *").fill("First, edited");
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(page.getByText("not published yet")).toBeVisible();
  await expect(page.getByLabel("Title *")).toHaveValue("First, edited");
  await page.getByRole("button", { name: "Save and preview" }).click();
  await expect(page.locator(".ce-card h3")).toHaveText(["First, edited"]);
  await page.getByRole("link", { name: "Back to editing" }).click();
  // the preview has a "Publish changes" button too, so wait to have left it
  await expect(page.getByLabel("Title *")).toBeVisible();
  await page.getByRole("button", { name: "Publish", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Published");

  // the earlier version can be brought back
  await page.getByRole("button", { name: "Use this version" }).click();
  await expect(page.getByLabel("Title *")).toHaveValue("First");
  await page.getByRole("button", { name: "Discard them" }).click();
  await expect(page.getByLabel("Title *")).toHaveValue("First, edited");

  // order, hiding and deleting all wait for Publish
  await page.goto("/admin/certificates/new");
  await page.getByLabel("Title *").fill("Third");
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByRole("status")).toBeVisible();
  const publish = page.getByRole("button", { name: "Publish changes" });
  const live = page.locator(".ce-card h3");
  const onSite = async (titles: string[]) => {
    await page.goto("/certificates");
    await expect(live).toHaveText(titles);
    await page.goto("/admin/certificates");
  };
  await onSite(["Third", "First, edited"]);

  await page.getByRole("button", { name: "Move Third down" }).click();
  await expect(rows.locator("h2")).toHaveText([
    "Second",
    "Third",
    "First, edited",
  ]);
  await page.getByRole("button", { name: "Move Third down" }).click();
  // leaving before the list has changed would drop the move
  await expect(rows.locator("h2")).toHaveText([
    "Second",
    "First, edited",
    "Third",
  ]);
  await expect(publish).toBeVisible();
  await onSite(["Third", "First, edited"]);
  await publish.click();
  await expect(page.getByRole("status")).toBeVisible();
  await onSite(["First, edited", "Third"]);

  await rows
    .filter({ hasText: "Third" })
    .getByRole("button", { name: "Hide" })
    .click();
  await expect(rows.filter({ hasText: "Third" })).toContainText(
    "will be hidden",
  );
  const first = rows.filter({ hasText: "First, edited" });
  await first.getByRole("button", { name: "Delete" }).click();
  await expect(first).toContainText("will be deleted");
  await onSite(["First, edited", "Third"]);
  await page.getByRole("link", { name: "Preview changes" }).click();
  // nothing left to show, so the sample entries stand in
  await expect(page.locator(".ce-card .ce-sample")).toHaveCount(12);
  await publish.click();
  await expect(rows).toHaveCount(2);
  await page.getByRole("button", { name: "Undo delete" }).click();
  await expect(rows).toHaveCount(3);
  await expect(first).toContainText("Hidden");

  for (let left = 3; left > 0; left--) {
    await rows.nth(0).getByRole("button", { name: "Delete" }).click();
    await expect(rows).toHaveCount(left - 1);
  }
  for (let left = 3; left > 0; left--) {
    await page.getByText("Delete for good").first().click();
    await page.getByRole("button", { name: "Yes, remove it forever" }).click();
    await expect(page.getByText("Delete for good")).toHaveCount(left - 1);
  }
});

test("refuses a file that is not a picture", async ({ page }) => {
  await signIn(page);
  await page.goto("/admin/certificates/new");
  await page.getByLabel("Title *").fill("Upload");
  await page.locator('input[name="image__file"]').setInputFiles({
    name: "fake.png",
    mimeType: "image/png",
    buffer: Buffer.from("<svg></svg>"),
  });
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.locator(".cms-error")).toContainText("choose a PNG");
  await expect(page.getByLabel("Title *")).toHaveValue("Upload");
});

test("the dashboard searches and lists what changed", async ({ page }) => {
  await signIn(page);
  await add(page, "Findable", "Publish");
  await page.goto("/admin");
  await expect(
    page.getByRole("link", { name: "Added certificate: Findable" }),
  ).toBeVisible();
  await page.getByRole("searchbox").fill("finda");
  await page.getByRole("searchbox").press("Enter");
  await expect(page.locator(".cms-rows h2")).toHaveText(["Findable"]);
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/admin");
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
  // tidy up, so later tests see an empty site
  await page.goto("/admin/certificates");
  await page.getByRole("button", { name: "Hide" }).click();
  await page.getByRole("button", { name: "Publish changes" }).click();
  await page.getByRole("button", { name: "Delete", exact: true }).click();
  await page.getByText("Delete for good").click();
  await page.getByRole("button", { name: "Yes, remove it forever" }).click();
  await expect(page.getByText("Delete for good")).toHaveCount(0);
});

test("the split view shows what is being typed", async ({ page }) => {
  await signIn(page);
  await page.goto("/admin/certificates/new");
  await page.getByRole("button", { name: "Live preview" }).click();
  const site = page.frameLocator('iframe[title="Live preview of your site"]');
  await page.getByLabel("Title *").fill("Typed just now");
  await expect(site.locator(".ce-card h3")).toHaveText(["Typed just now"]);
  await page.getByRole("button", { name: "Phone" }).click();
  await expect(page.locator(".cms-stage iframe")).toHaveCSS("width", "390px");
  await page.getByRole("button", { name: "Editor only" }).click();
  await expect(page.locator(".cms-stage")).toHaveCount(0);
});

test("edits a project and drags it to another place", async ({ page }) => {
  await signIn(page);
  // tall enough to drag along the list without scrolling
  await page.setViewportSize({ width: 1400, height: 2400 });
  await page.goto("/admin/projects");
  const names = page.locator(".cms-editor > .cms-rows h2");
  await expect(names).toHaveCount(9);
  await page
    .getByTitle("Drag DocOcto")
    .dragTo(page.getByRole("heading", { name: "Beyond Popularity" }));
  await expect(names.first()).toHaveText("DocOcto");
  await expect(
    page.getByRole("button", { name: "Publish changes" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Discard", exact: false }).click();
  await expect(names.first()).toHaveText("Beyond Popularity");

  // the Read More window follows what is typed
  await page
    .locator(".cms-editor > .cms-rows > li")
    .filter({ hasText: "DocOcto" })
    .getByRole("link", { name: "Edit" })
    .click();
  await page.getByRole("button", { name: "Live preview" }).click();
  const site = page.frameLocator('iframe[title="Live preview of your site"]');
  // typing in a section opens that window by itself
  await page.getByLabel("Text of section 3").fill("Typed problem");
  await expect(site.getByRole("dialog")).toContainText("Typed problem");
  await page.getByLabel("Title *").click();
  await expect(site.getByRole("dialog")).toHaveCount(0);

  // sections can be added, renamed, filed under a tab, moved and removed
  await page.getByRole("button", { name: "Add a section" }).click();
  await page.getByLabel("Heading of section 12").fill("Demo Notes");
  await page.getByLabel("Tab of section 12").fill("Demo");
  await page.getByLabel("Text of section 12").fill("Typed notes");
  await page.getByLabel("Text of section 12").selectText();
  await page.getByRole("button", { name: "Big, section 12" }).click();
  await page.getByRole("button", { name: "pink text, section 12" }).click();
  await expect(page.getByLabel("Text of section 12")).toHaveValue(
    "{big pink} Typed notes",
  );
  await expect(site.getByText("Typed notes")).toHaveClass("ln-big ln-pink");
  await page
    .getByRole("radiogroup", { name: "Highlight of section 12" })
    .getByRole("radio", { name: "pink" })
    .check();
  await expect(
    site.getByRole("heading", { name: "Demo Notes" }),
  ).toHaveAttribute("data-hl", "pink");
  const tabs = site
    .getByRole("group", { name: "Contents" })
    .getByRole("button");
  await expect(tabs).toHaveCount(5);
  await expect(site.getByRole("dialog")).toContainText("Typed notes");
  await page.getByRole("button", { name: "Move up section 12" }).click();
  await page
    .getByRole("button", { name: "Remove section 1", exact: true })
    .click();
  await page.getByRole("button", { name: "Add a tile" }).click();
  await page.getByLabel("Heading of tile 1").fill("99");
  await page.getByLabel("Text of tile 1").fill("typed tile");
  await page.getByLabel("Text of section 1", { exact: true }).click();
  await expect(site.getByRole("dialog")).toContainText("typed tile");
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByRole("status")).toContainText("Published");
  await expect(page.getByLabel("Heading of section 10")).toHaveValue(
    "Demo Notes",
  );
  await expect(
    page
      .getByRole("radiogroup", { name: "Highlight of section 10" })
      .getByRole("radio", { name: "pink" }),
  ).toBeChecked();
});

// A public page loaded ahead while it is being published can stay out of date.
test("the project editor does not load the public page ahead", async ({
  page,
}) => {
  await signIn(page);
  const ahead: string[] = [];
  page.on("request", (r) => {
    const { pathname } = new URL(r.url());
    if (pathname === "/projects") ahead.push(r.url());
  });
  await page.goto("/admin/projects");
  await page
    .locator(".cms-editor > .cms-rows > li")
    .filter({ hasText: "Scribble" })
    .getByRole("link", { name: "Edit" })
    .click();
  const site = page.frameLocator('iframe[title="Live preview of your site"]');
  await expect(site.locator("nav .nav-link").first()).toBeVisible();
  await page.waitForLoadState("networkidle");
  expect(ahead).toEqual([]);
});

test("renames and adds the project buttons", async ({ page }) => {
  await signIn(page);
  await page.goto("/admin/buttons");
  await page.getByLabel("Text on the button of tab 1").fill("Papers");
  await page.getByRole("button", { name: "Add a filter" }).click();
  await page.getByLabel("Text on the button of filter 6").fill("Desktop apps");
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByRole("status")).toContainText("Published");

  // put a project under the new filter
  await page.goto("/admin/projects");
  await page
    .locator(".cms-editor > .cms-rows > li")
    .filter({ hasText: "Scribble" })
    .getByRole("link", { name: "Edit" })
    .click();
  await page.getByRole("checkbox", { name: "Desktop apps" }).check();
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByRole("status")).toContainText("Published");

  await page.goto("/projects");
  await expect(page.getByRole("button", { name: "Papers" })).toBeVisible();
  await page.getByRole("button", { name: "Desktop apps" }).click();
  await expect(page.locator(".pj-card h2")).toHaveText([/Scribble/]);

  // the earlier buttons come back
  await page.goto("/admin/buttons");
  await page.getByRole("button", { name: "Use this version" }).first().click();
  await expect(page.getByLabel("Text on the button of tab 1")).toHaveValue(
    "Research Projects",
  );
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByRole("status")).toContainText("Published");
});
