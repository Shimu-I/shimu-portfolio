import { expect, test } from "vitest";
import { sectionChanges } from "../../lib/activity";

test("lists the sections changed, without the styles saved along", () => {
  const rows = [
    { id: "1", key: "hero" },
    { id: "2", key: "styles" },
  ];
  const stamp = (row_id: string, at: string) => ({
    table_name: "settings",
    row_id,
    at,
  });
  const list = sectionChanges(
    rows,
    [
      stamp("1", "2026-12-25T10:00:00Z"),
      stamp("2", "2026-12-25T10:00:01Z"),
      stamp("2", "2026-12-25T11:00:00Z"),
      stamp("9", "2026-12-25T11:00:00Z"),
    ],
    [stamp("1", "2026-12-25T12:00:00Z")],
  );
  expect(list.map((c) => `${c.what} ${c.key}`)).toEqual([
    "Published hero",
    "Published styles",
    "Saved changes to hero",
  ]);
});
