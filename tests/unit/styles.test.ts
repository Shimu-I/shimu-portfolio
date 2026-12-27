import { expect, test } from "vitest";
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
