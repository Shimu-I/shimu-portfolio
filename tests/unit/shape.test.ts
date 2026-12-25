import { expect, test } from "vitest";
import { cleanHero, defaultHero } from "../../lib/hero";
import { cleanHome, defaultHome } from "../../lib/home";
import { cleanShape } from "../../lib/shape";

test("keeps only a safe shape", () => {
  expect(cleanShape("200x60;0,0 150,0 50,-5")).toBe("200x60;0,0 100,0 50,0");
  expect(cleanShape("url(x);red")).toBe("");
  expect(cleanShape("9999x1;")).toBe("1200x24;");
});

test("stores shapes with the items", () => {
  const shape = "200x0;";
  const hero = cleanHero({
    chips: [{ ...defaultHero.chips[0], shape }],
  }).hero;
  expect(hero.chips[0].shape).toBe(shape);
  const home = cleanHome({
    education: [{ ...defaultHome.education[0], shape }],
  }).value;
  expect(home.education[0].shape).toBe(shape);
  // a shape alone does not make an entry
  expect(cleanHome({ education: [{ shape }] }).value.education).toEqual([]);
});
