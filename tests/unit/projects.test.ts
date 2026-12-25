import { existsSync } from "node:fs";
import { expect, test } from "vitest";
import { tools } from "../../lib/content";
import { logo } from "../../lib/logo";
import { blocks, fromRow, type ProjectRow } from "../../lib/projects";
import seed from "../e2e/projects.json";

test("turns a row into a card and its Read More window", () => {
  const card = fromRow({
    id: "1",
    category: "thesis",
    title: "A",
    summary: "About it",
    url: null,
    tags: "x, y",
    outcome: "",
  });
  expect(card.tags).toEqual(["x", "y"]);
  expect(card.subtitle).toBe("About it");
  expect(card.photo).toBe(false);
  // empty sections are left out, and the tags stand in for the tech stack
  expect(card.sections.map((s) => s.name)).toEqual(["Overview", "Tech Stack"]);
  expect(blocks("Intro\n- one\n- two")).toEqual([
    { text: "Intro" },
    { items: ["one", "two"] },
  ]);
});

test("every tool and project has its picture", () => {
  const files = [
    ...tools.flatMap(([, names]) => names.map(logo)),
    ...(seed as ProjectRow[]).map((p) => p.image!),
  ];
  expect(files.filter((f) => !existsSync("public" + f))).toEqual([]);
});
