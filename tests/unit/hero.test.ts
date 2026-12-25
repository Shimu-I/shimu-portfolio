import { expect, test } from "vitest";
import { cleanHero, defaultHero } from "../../lib/hero";

test("keeps the default when nothing is stored", () => {
  expect(cleanHero(null)).toEqual({ hero: defaultHero, error: undefined });
});

test("refuses unsafe links and limits the snow", () => {
  for (const link of ["javascript:alert(1)", "//evil.example", ""]) {
    const bad = cleanHero({
      buttons: [{ text: "Go", link, style: "filled" }],
    });
    expect(bad.error).toContain("Go");
    expect(bad.hero.buttons[0].link).toBe("");
  }
  expect(cleanHero({ background: "data:text/html,x" }).error).toBeTruthy();
  const { snow } = cleanHero({
    snow: {
      amount: 9999,
      smallest: 50,
      largest: 10,
      color: "red",
      shapes: [9],
    },
  }).hero;
  expect(snow).toMatchObject({ amount: 150, smallest: 50, largest: 50 });
  expect(snow.color).toBe(defaultHero.snow.color);
  expect(snow.shapes).toHaveLength(6);
});
