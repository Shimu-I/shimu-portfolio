import { existsSync } from "node:fs";
import { expect, test } from "vitest";
import { commas, defaultHome } from "../../lib/home";
import { logo } from "../../lib/logo";
import {
  blocks,
  cleanButtons,
  fromRow,
  type ProjectRow,
} from "../../lib/projects";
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
  // all eleven sections are there, and the tags stand in for the tech stack
  expect(card.sections).toHaveLength(11);
  expect(card.sections.find((s) => s.name === "Tech Stack")?.text).toBe(
    "- x\n- y",
  );
  expect(blocks("Intro\n- one\n- two")).toEqual([
    { text: "Intro" },
    { items: ["one", "two"] },
  ]);
});

test("every tool and project has its picture", () => {
  const files = [
    ...defaultHome.tools.flatMap((t) => commas(t.names).map(logo)),
    ...defaultHome.channels.map((c) => c.picture),
    ...(seed as ProjectRow[]).map((p) => p.image!),
  ];
  expect(files.filter((f) => !existsSync("public" + f))).toEqual([]);
});

test("keeps a button's id when renamed, and moves orphans to the first tab", () => {
  const { value } = cleanButtons({
    tabs: [{ id: "research", name: "Papers" }, { name: "Side work" }],
    open: "gone",
    filters: [],
  });
  expect(value.tabs.map((t) => t.id)).toEqual(["research", "side-work"]);
  expect(value.open).toBe("research");
  const card = fromRow(
    { id: "1", category: "thesis", title: "A", url: null },
    value,
  );
  expect(card.tab).toBe("research");
  expect(cleanButtons({ tabs: [] }).error).toBeTruthy();
});
