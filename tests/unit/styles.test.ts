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
