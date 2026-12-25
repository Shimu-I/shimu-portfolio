import { expect, test } from "vitest";
import { cleanFooter, defaultFooter, links, pageOf } from "../../lib/footer";

test("keeps the footer as it was until something else is published", () => {
  expect(cleanFooter(null)).toEqual({
    value: defaultFooter,
    error: undefined,
  });
});

test("refuses unsafe links", () => {
  const bad = cleanFooter({
    columns: [{ title: "x", links: "Bad | javascript:alert(1)" }],
    socials: [{ kind: "GitHub", url: "//evil.example" }],
  });
  expect(bad.error).toBeTruthy();
  expect(bad.value.socials).toEqual([]);
  expect(links("Bad | javascript:alert(1)\nOk | /cv")).toEqual([
    { name: "Ok", url: "/cv" },
  ]);
});

test("accepts a plain email address", () => {
  const { value } = cleanFooter({
    socials: [{ kind: "Email", url: "a@b.co" }],
  });
  expect(value.socials[0].url).toBe("mailto:a@b.co");
});

test("keeps the pages without snow, and nothing that is not a page", () => {
  const { value } = cleanFooter({ noSnow: ["/", "/cv", "/cv", "//x", 3] });
  expect(value.noSnow).toEqual(["/", "/cv"]);
  expect(["/", "/index", "/cv", "/cv/more"].map(pageOf)).toEqual([
    "/",
    "/",
    "/cv",
    "/cv",
  ]);
});
