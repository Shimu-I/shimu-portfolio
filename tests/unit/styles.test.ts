import { expect, test } from "vitest";
import { looks } from "../../lib/looks";
import { cleanOptions, groups, layouts } from "../../lib/phone-options";
import { cleanStyles, readable, styleSheet } from "../../lib/styles";

test("only page spots and plain colours reach the style sheet", () => {
  const { value } = cleanStyles({
    rules: [
      { at: "#education > h2:nth-of-type(1)", size: 500, color: "red" },
      { at: "body{display:none}", size: 120, color: "" },
      { at: "footer", size: 100, color: "" },
    ],
  });
  expect(value.rules).toEqual([
    { at: "#education > h2:nth-of-type(1)", size: 180, color: "" },
  ]);
  expect(styleSheet(value)).toBe("#education > h2:nth-of-type(1){zoom:1.8}");
});

test("a colour is moved until it can be read in each theme", () => {
  expect(readable("#000000", "dark")).not.toBe("#000000");
  expect(readable("#ffffff", "light")).not.toBe("#ffffff");
  expect(readable("#ffffff", "dark")).toBe("#ffffff");
});

test("phone changes stay inside the phone width", () => {
  const at = "#education > h2:nth-of-type(1)";
  const { value } = cleanStyles({
    rules: [
      {
        at,
        size: 120,
        color: "",
        phone: { size: 80, top: 12, align: "center", color: "x}", hide: false },
      },
      { at: "footer", size: 100, color: "", phone: { hide: true, size: 100 } },
      { at: "div.nav-inner", size: 100, color: "", phone: {} },
    ],
  });
  expect(value.rules).toEqual([
    { at, size: 120, color: "", phone: { size: 80, top: 12, align: "center" } },
    { at: "footer", size: 100, color: "", phone: { hide: true } },
  ]);
  expect(styleSheet(value)).toBe(
    `${at}{zoom:1.2}@media (max-width:680px){${at}{zoom:0.8}` +
      `${at}{margin-top:12px!important}${at}{text-align:center!important}` +
      "footer{display:none!important}}",
  );
  // the editor keeps a hidden part in sight
  expect(styleSheet(value, true)).not.toContain("display:none");
});

test("designs for one part are kept within their limits", () => {
  const { value } = cleanStyles({
    rules: [
      {
        at: "footer",
        size: 100,
        color: "",
        phone: { width: 900, x: -5.4, look: "constructor", back: "url(x)" },
      },
      {
        at: "#education",
        size: 100,
        color: "",
        phone: { look: "Glass", round: 12, solid: 1 },
      },
    ],
  });
  expect(value.rules.map((r) => r.phone)).toEqual([
    { width: 100, x: -5 },
    { look: "Glass", round: 12, solid: 10 },
  ]);
});

test("whole-phone options: only known ones, and only what is not usual", () => {
  expect(
    cleanOptions({
      title: 900,
      name: 36,
      bar: "Solid",
      menu: "Small panel",
      certs: "}body{",
      other: 5,
    }),
  ).toEqual({ title: 42, bar: "Solid" });
  expect(cleanOptions({ toString: 3, name: "36" })).toBeUndefined();
  for (const [name, layout] of Object.entries(layouts))
    expect(cleanOptions(layout) ?? {}, name).toEqual(layout);
});

test("every option and look is complete CSS for phones only", () => {
  const phone = Object.fromEntries(
    groups.flatMap((g) =>
      g.options.map((o) => [
        o.key,
        "choices" in o ? Object.keys(o.choices).at(-1)! : o.max,
      ]),
    ),
  );
  const rules = Object.keys(looks).map((look, i) => ({
    at: `#part${i}`,
    size: 100,
    color: "",
    phone: { look },
  }));
  const css = styleSheet(cleanStyles({ rules, phone }).value);
  expect(css).toMatch(/^@media \(max-width:680px\)\{.*\}$/);
  expect(css.split("{").length).toBe(css.split("}").length);
  expect(css).not.toMatch(/undefined|NaN/);
});
