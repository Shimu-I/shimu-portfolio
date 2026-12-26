import { expect, test } from "vitest";
import { restyle, styledLine } from "../../lib/line-style";

test("reads a line's look, and leaves other braces alone", () => {
  expect(styledLine("{big pink} Hello")).toEqual({
    look: ["big", "pink"],
    text: "Hello",
  });
  expect(styledLine("{name} is kept")).toEqual({
    look: [],
    text: "{name} is kept",
  });
});

test("changes the lines the selection touches", () => {
  const text = "Intro\n- one\n- two";
  const bold = restyle(text, 8, 14, "bold");
  expect(bold.text).toBe("Intro\n- {bold} one\n- {bold} two");
  expect(restyle(bold.text, bold.from, bold.to, "bold").text).toBe(text);
  expect(restyle(text, 0, 0, "big").text).toBe("{big} Intro\n- one\n- two");
  expect(restyle("{big teal} a", 0, 0, "normal size").text).toBe("{teal} a");
  expect(restyle("{big teal} a", 0, 0, "clear").text).toBe("a");
});
