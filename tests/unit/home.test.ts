import { existsSync } from "node:fs";
import { expect, test } from "vitest";
import { cleanHome, defaultHome, schoolLogo } from "../../lib/home";

test("every school has a logo, also when none was stored", () => {
  for (const { school } of defaultHome.education) {
    const [saved] = cleanHome({ education: [{ school }] }).value.education;
    expect(existsSync(`public${schoolLogo(saved)}`)).toBe(true);
    expect(schoolLogo(saved)).toMatch(/^\/schools\//);
  }
  expect(schoolLogo({ school: "Another", logo: "" })).toBe("");
  expect(schoolLogo({ school: "Dhaka Commerce College", logo: "/a.png" })).toBe(
    "/a.png",
  );
});

test("refuses an unsafe logo address", () => {
  const { value, error } = cleanHome({
    education: [{ school: "A", logo: "javascript:alert(1)" }],
  });
  expect(value.education[0].logo).toBe("");
  expect(error).toContain("logo");
});

test("shows the graduation date after the thesis", () => {
  expect(defaultHome.education[0].notes.split("\n").slice(1)).toEqual([
    expect.stringMatching(/^Thesis:/),
    "Graduation: February 2027",
  ]);
});
