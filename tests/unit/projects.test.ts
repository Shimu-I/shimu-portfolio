import { expect, test } from "vitest";
import { groupProjects } from "../../lib/projects";

test("puts each project under its category", () => {
  const groups = groupProjects([
    { id: "1", title: "A", summary: "", url: null, category: "thesis" },
  ]);
  expect(groups.map((g) => g.items.length)).toEqual([0, 0, 1]);
});
