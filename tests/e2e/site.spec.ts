import { expect, test } from "@playwright/test";

test("navigates between pages and toggles the theme", async ({ page }) => {
  await page.goto("/");
  for (const [link, heading] of [
    ["Projects", "Research & Projects"],
    ["CV", "Curriculum Vitae"],
    ["Certificates", "My Certificates"],
    ["Contact", "Let’s Connect"],
  ]) {
    await page
      .getByRole("navigation")
      .getByRole("link", { name: link, exact: true })
      .click();
    await expect(
      page.getByRole("heading", { level: 1, name: heading }),
    ).toBeVisible();
  }
  const html = page.locator("html");
  const before = await html.getAttribute("data-theme");
  await page.getByRole("button", { name: "Toggle dark mode" }).click();
  await expect(html).not.toHaveAttribute("data-theme", before!);
});

for (const width of [390, 1440]) {
  test(`inner pages share one header design at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    const sizes = new Set<string>();
    for (const path of ["/projects", "/cv", "/certificates", "/contact"]) {
      await page.goto(path);
      const title = page.locator(".ct-hero h1");
      await expect(title).toBeVisible();
      sizes.add(await title.evaluate((el) => getComputedStyle(el).fontSize));
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    }
    expect(sizes.size).toBe(1);
  });
}

test("at least a third of the first screen shows page content", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1370, height: 634 });
  for (const path of ["/projects", "/cv", "/certificates", "/contact"]) {
    await page.goto(path);
    const content = await page.locator(".ct-hero + *").boundingBox();
    expect(content!.y).toBeLessThanOrEqual((634 * 2) / 3);
  }
});

test("the landing page has every section and channel", async ({ page }) => {
  await page.goto("/");
  for (const name of [
    "Education",
    "Experience",
    "Tools I Have Used",
    "Achievements",
    "Academic Reference",
    "My Favourite YouTube Channels",
  ]) {
    await expect(page.getByRole("heading", { level: 2, name })).toBeAttached();
  }
  const channels = page.locator(".hm-channels button");
  await expect(channels).toHaveCount(8);
  // a click keeps that channel on the screen
  await channels.nth(2).click();
  await expect(channels.nth(2)).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".hm-video h3")).toHaveText("Tina Huang");
  await page.setViewportSize({ width: 390, height: 800 });
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test("shows projects by tab, and opens one to read more", async ({ page }) => {
  await page.goto("/projects");
  const cards = page.locator(".pj-card");
  await expect(cards).toHaveCount(6);
  await page.getByRole("button", { name: "Thesis" }).click();
  await expect(cards).toHaveCount(1);
  await page.getByRole("button", { name: "Research Projects" }).click();
  await expect(cards).toHaveCount(2);
  await expect(cards.first().getByRole("link")).toHaveText("View Code");
  // the earlier filters look through every project
  const filters = page.getByRole("group", { name: "Filter projects" });
  await expect(filters.getByRole("button")).toHaveText([
    "All",
    "Research",
    "ML / AI",
    "Computer Vision",
    "Software",
    "Others",
  ]);
  await filters.getByRole("button", { name: "Computer Vision" }).click();
  await expect(cards).toHaveCount(2);
  await page.getByRole("button", { name: "Research Projects" }).click();

  await cards.first().getByRole("button", { name: "Read More" }).click();
  const window = page.getByRole("dialog", { name: "Beyond Popularity" });
  const headings = window.getByRole("heading", { level: 3 });
  // Summary lists every section; the other tabs their own
  await expect(headings).toHaveText([
    "Overview",
    "Tech Stack",
    "Problem Statement",
    "Solution",
    "Key Features",
    "My Role",
    "Limitations",
    "Future Work",
    "Outcome",
    "Challenges",
    "What I Learned",
  ]);
  const contents = window.getByRole("group", { name: "Contents" });
  await expect(contents.getByRole("button")).toHaveText([
    "Summary",
    "How it works",
    "Results",
    "Learnings",
  ]);
  // long text scrolls under the tabs, which stay put
  await page.setViewportSize({ width: 1370, height: 634 });
  const text = window.locator(".pw-body");
  // once it has grown out of its card
  await window.evaluate((w) =>
    Promise.all(w.getAnimations().map((a) => a.finished)),
  );
  const under = async () =>
    (await contents.boundingBox())!.y - (await window.boundingBox())!.y;
  const top = await under();
  await text.evaluate((e) => (e.scrollTop = e.scrollHeight));
  expect(await text.evaluate((e) => e.scrollTop)).toBeGreaterThan(0);
  expect(await under()).toBeCloseTo(top, 0);
  await contents.getByRole("button", { name: "Learnings" }).click();
  await expect(headings).toHaveText(["Challenges", "What I Learned"]);
  // the menu bar stays above the blurred page
  await expect(
    page.getByRole("navigation", { name: "Main navigation" }),
  ).toBeVisible();
  await expect(
    window.getByRole("link", { name: "View on GitHub" }),
  ).toBeVisible();
  await expect(window.getByRole("link", { name: "Learn More" })).toBeVisible();
  // the cards are a column beside it; another card takes its place
  await page.setViewportSize({ width: 1370, height: 820 });
  await expect(filters).toBeHidden();
  const beside = (await window.boundingBox())!;
  const first = (await cards.first().boundingBox())!;
  expect(first.x + first.width).toBeLessThanOrEqual(beside.x);
  await cards.nth(1).click({ position: { x: 100, y: 60 } });
  await expect(page.getByRole("dialog")).toHaveCount(1);
  await expect(window).toHaveCount(0);
  await expect(cards.nth(1)).toHaveAttribute("aria-current", "true");
  // a click on empty space brings the grid back
  await page.mouse.click(10, 500);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(filters).toBeVisible();
  await cards.first().getByRole("button", { name: "Read More" }).click();
  await page.keyboard.press("Escape");
  await expect(window).toHaveCount(0);

  await page.setViewportSize({ width: 390, height: 800 });
  await cards.first().getByRole("button", { name: "Read More" }).click();
  const box = await window.boundingBox();
  expect(box!.width).toBeLessThanOrEqual(390);
  await window.getByRole("button", { name: "Close" }).click();
  await expect(window).toHaveCount(0);
});

test("shows sample certificates as a gallery or a directory", async ({
  page,
}) => {
  await page.goto("/certificates");
  const cards = page.locator(".ce-card");
  await expect(cards).toHaveCount(12);
  // every made-up entry says so, and none links anywhere
  await expect(page.locator(".ce-card .ce-sample")).toHaveCount(12);
  await expect(page.locator(".ce-card a")).toHaveCount(0);
  await page.getByRole("button", { name: "Python", exact: true }).click();
  await expect(cards).toHaveCount(3);
  await page.getByRole("button", { name: "All", exact: true }).click();
  await page.getByRole("button", { name: "Directory" }).click();
  await expect(
    page.getByRole("heading", { name: "Learning, Documented." }),
  ).toBeVisible();
  await expect(page.locator(".ce-group")).toHaveCount(4);
  await expect(cards).toHaveCount(12);
});

test("filters the tools by group and by search", async ({ page }) => {
  await page.goto("/");
  const rows = page.locator(".tk-row");
  // the favourites show first
  await expect(rows).toHaveCount(1);
  await expect(page.locator(".tk-logos li")).toHaveCount(5);
  await page.getByRole("button", { name: "All Tools" }).click();
  await expect(rows).toHaveCount(10);
  await page.getByRole("button", { name: "Design", exact: true }).click();
  await expect(rows).toHaveCount(1);
  await page.getByRole("button", { name: "All Tools" }).click();
  await page.getByRole("searchbox", { name: "Search tools" }).fill("figma");
  await expect(page.locator(".tk-logos li")).toHaveText(["Figma"]);
});

test("walks the work trail to the chosen job", async ({ page }) => {
  await page.goto("/");
  const jobs = page.locator(".jn-card");
  const walked = page.locator(".jn-print.jn-on");
  await expect(jobs).toHaveCount(3);
  // nothing is open, and nothing walks, until the visitor gets there
  await expect(page.locator(".jn-card em")).toHaveCount(0);
  await expect(walked).toHaveCount(0);
  await page.locator(".jn-trail").scrollIntoViewIfNeeded();
  await page.mouse.wheel(0, 200);
  await expect(walked).toHaveCount(10);
  await jobs.first().click();
  await expect(jobs.first()).toContainText("tutoring sessions");
  // two footprints lie before the first stop
  await expect(walked).toHaveCount(2);
  await page.keyboard.press("Escape");
  await expect(page.locator(".jn-card em")).toHaveCount(0);
});

test("turns the falling snow off and on, and remembers it", async ({
  page,
}) => {
  await page.goto("/");
  const snow = page.locator(".hm-snow");
  const button = page.getByRole("button", { name: "Falling snow" });
  await expect(snow).toBeVisible();
  await button.click();
  await expect(snow).toBeHidden();
  await page.reload();
  await expect(snow).toBeHidden();
  await button.click();
  await expect(snow).toBeVisible();
  // the same snow and button on the other pages
  await page.getByRole("link", { name: "Contact" }).first().click();
  await expect(snow).toHaveCount(1);
  await expect(button).toBeVisible();
});

test("stays dark when the browser has to redraw the page", async ({ page }) => {
  // a server page that differs from the browser's makes React redraw it all
  await page.route("/", async (route) => {
    const response = await route.fetch();
    // leave out the snow button, as the live server did
    const body = (await response.text()).replace(
      /<button[^>]*btn-snow[^>]*>.*?<\/button>/,
      "",
    );
    await route.fulfill({ response, body });
  });
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect.poll(() => errors.join()).toContain("418");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("opens dark, even if light was chosen on an earlier visit", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.addInitScript(() => localStorage.setItem("pf-theme", "light"));
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.getByRole("button", { name: "Toggle dark mode" }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("changes pages with stardust and keeps the menu bar still", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const start = document.startViewTransition.bind(document);
    document.startViewTransition = (...args) => {
      document.documentElement.dataset.faded = "yes";
      return start(...args);
    };
  });
  await page.goto("/");
  await page.getByRole("link", { name: "Contact" }).first().click();
  await expect(page).toHaveURL(/contact/);
  await expect(page.locator("html")).toHaveAttribute("data-faded", "yes");
  await expect(
    page.getByRole("navigation", { name: "Main navigation" }),
  ).toHaveCSS("view-transition-name", "site-nav");
  // the stars stay where they are from one page to the next
  const sky = await page.locator(".ct-sky canvas").elementHandle();
  await page.getByRole("link", { name: "Projects" }).first().click();
  await expect(page).toHaveURL(/projects/);
  // the particles gather, then clear away
  await expect(page.locator("canvas.stardust")).toBeAttached();
  await expect(page.locator("canvas.stardust")).not.toBeAttached();
  expect(await sky!.evaluate((c) => c.isConnected)).toBe(true);
});

test("leaves the Contact page without breaking", async ({ page }) => {
  await page.goto("/contact");
  await page.getByRole("link", { name: "Home" }).first().click();
  await expect(page.locator(".hm-hero")).toBeVisible();
});

test("shows every page of the CV file", async ({ page }) => {
  await page.goto("/cv");
  await expect(page.locator("#cv-inner .cv-pg")).toHaveCount(3);
  await expect(page.locator("#cv-pt")).toHaveText("/ 3");
});

for (const width of [390, 1370, 1920])
  test(`no text is bigger than its section's heading at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("/");
    const tooBig = await page.locator(".hm-section").evaluateAll((sections) =>
      sections.flatMap((s) => {
        const size = (el: Element, part?: string) =>
          parseFloat(getComputedStyle(el, part).fontSize);
        const most = size(s.querySelector("h2")!);
        return Array.from(s.querySelectorAll("*:not([data-art])"))
          .filter(
            (el) =>
              (Array.from(el.childNodes).some(
                (n) => n.nodeType === 3 && n.textContent!.trim(),
              ) &&
                size(el) > most) ||
              ["::before", "::after"].some(
                (part) =>
                  // the outlined year and initials are artwork
                  !el.matches(".ed-main") &&
                  /["\w]/.test(
                    getComputedStyle(el, part).content.replace(
                      /^(none|normal|"")$/,
                      "",
                    ),
                  ) &&
                  size(el, part) > most,
              ),
          )
          .map((el) => `${s.id}: ${el.textContent!.slice(0, 30)}`);
      }),
    );
    expect(tooBig).toEqual([]);
  });

test("section labels are written as typed, not in capitals", async ({
  page,
}) => {
  for (const path of ["/", "/projects", "/cv", "/certificates", "/contact"]) {
    await page.goto(path);
    const labels = page.locator(".hm-tag, .ct-tag, .ct-status");
    // Contact hides its label when the window is short
    await expect(labels.first()).toBeAttached();
    for (const label of await labels.all())
      await expect(label).toHaveCSS("text-transform", "none");
  }
});

test("a school's logo moves while it is pointed at", async ({ page }) => {
  await page.goto("/");
  const logo = page.locator(".ed-item img").first();
  await expect(logo).toHaveCSS("animation-name", "none");
  await logo.hover();
  await expect(logo).toHaveCSS("animation-name", "edSway");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(logo).toHaveCSS("animation-name", "none");
});

test("landing headings are the size of the Projects title", async ({
  page,
}) => {
  const size = (el: Element) => getComputedStyle(el).fontSize;
  for (const width of [390, 1370, 1920]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("/projects");
    const title = await page.locator("h1").evaluate(size);
    await page.goto("/");
    for (const heading of await page.locator(".hm-section h2").all())
      await expect(heading).toHaveCSS("font-size", title);
  }
});

for (const [width, height] of [
  [390, 844],
  [1370, 634],
  [1920, 930],
])
  test(`the top of Home steps down in size at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    const sizes = await page
      .locator(".hm-hero")
      .evaluate((hero) =>
        ["h1", "dd", ".hm-line", ".hm-intro", ".hm-focus li"].map((s) =>
          parseFloat(getComputedStyle(hero.querySelector(s)!).fontSize),
        ),
      );
    for (let i = 1; i < sizes.length; i++)
      expect(sizes[i]).toBeLessThan(sizes[i - 1]);
    for (const s of [".hm-badge", ".hm-button", "dt"])
      await expect(page.locator(`.hm-hero ${s}`).first()).toHaveCSS(
        "font-size",
        `${sizes.at(-1)}px`,
      );
  });

for (const path of ["/", "/projects", "/cv", "/certificates", "/contact"])
  test(`no button on ${path} is a pill or a circle`, async ({ page }) => {
    await page.goto(path);
    const round = await page
      .locator("main button, main a, nav button, .hm-focus li")
      .evaluateAll((all) =>
        all
          .filter((el) => {
            const { height } = el.getBoundingClientRect();
            const r = getComputedStyle(el).borderTopLeftRadius;
            return (
              height > 0 &&
              (r.endsWith("%") ? r !== "0%" : parseFloat(r) > height * 0.3)
            );
          })
          .map((el) => `${el.className}: ${el.textContent}`),
      );
    expect(round).toEqual([]);
  });

test("a topic chip slips from its place when pointed at, and returns", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1370, height: 800 });
  await page.goto("/");
  const chip = page.locator(".hm-focus li").nth(1);
  const falling = () =>
    chip.evaluate(
      (el) => el.getAnimations().filter((a) => a.id === "slip").length,
    );
  // the one that plays when the page opens
  await expect.poll(falling).toBe(1);
  await expect.poll(falling, { timeout: 8000 }).toBe(0);
  const place = (await chip.boundingBox())!;
  await chip.hover();
  await expect
    .poll(async () => (await chip.boundingBox())!.y - place.y)
    .toBeGreaterThan(8);
  await expect.poll(falling, { timeout: 8000 }).toBe(0);
  expect(await chip.boundingBox()).toEqual(place);
});

test("only the chosen experience card grows, and empty space closes it", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1370, height: 900 });
  await page.goto("/");
  const cards = page.locator(".jn-card");
  const heights = () =>
    cards.evaluateAll((all) => all.map((c) => (c as HTMLElement).offsetHeight));
  await expect(page.locator(".jn-card em")).toHaveCount(0);
  const [first, second, third] = await heights();
  expect(new Set([first, second, third]).size).toBe(1);
  await cards.nth(1).hover();
  await expect(cards.nth(1)).toHaveAttribute("aria-expanded", "true");
  const open = await heights();
  expect(open[1]).toBeGreaterThan(second);
  expect([open[0], open[2]]).toEqual([first, third]);
  await cards.nth(1).click();
  await expect(page.locator(".jn-card em")).toHaveCount(1);
  await page.mouse.click(5, 450);
  await expect(page.locator(".jn-card em")).toHaveCount(0);
});
