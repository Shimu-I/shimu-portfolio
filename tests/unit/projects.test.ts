import { existsSync } from "node:fs";
import { expect, test } from "vitest";
import { projects, tools } from "../../lib/content";
import { logo } from "../../lib/logo";
import { fromRow, inFilter } from "../../lib/projects";

test("filters projects, including rows added in the database", () => {
  const row = fromRow({
    category: "thesis",
    title: "A",
    summary: "",
    url: null,
    tags: "x, y",
  });
  expect(row.tags).toEqual(["x", "y"]);
  expect(inFilter([row], "Research")).toHaveLength(1);
  expect(inFilter([row], "Software")).toHaveLength(0);
});

test("every tool and project has its picture", () => {
  const files = [
    ...tools.flatMap(([, names]) => names.map(logo)),
    ...projects.map((p) => p.image),
  ];
  expect(files.filter((f) => !existsSync("public" + f))).toEqual([]);
});
