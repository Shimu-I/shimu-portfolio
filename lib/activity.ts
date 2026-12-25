import type { CollectionKey } from "./collections";

export type Activity = {
  what: "Added" | "Updated" | "Deleted" | "Saved changes to";
  key: CollectionKey;
  id: string;
  title: string;
  at: string;
};

type Entry = {
  id: string;
  title: string;
  created_at: string;
  deleted_at: string | null;
};
type Stamp = { table_name: string; row_id: string; at: string };

// The latest things that happened, newest first.
export function recent(
  rows: Record<CollectionKey, Entry[]>,
  versions: Stamp[],
  drafts: Stamp[],
  limit = 5,
): Activity[] {
  const list: Activity[] = [];
  for (const key of Object.keys(rows) as CollectionKey[]) {
    const byId = new Map(rows[key].map((r) => [r.id, r]));
    const add = (what: Activity["what"], id: string, at: string) => {
      const title = byId.get(id)?.title;
      if (title) list.push({ what, key, id, title, at });
    };
    for (const r of rows[key]) {
      add("Added", r.id, r.created_at);
      if (r.deleted_at) add("Deleted", r.id, r.deleted_at);
    }
    for (const v of versions)
      if (v.table_name === key) add("Updated", v.row_id, v.at);
    for (const d of drafts)
      if (d.table_name === key) add("Saved changes to", d.row_id, d.at);
  }
  return list
    .sort((a, b) => Date.parse(b.at) - Date.parse(a.at))
    .slice(0, limit);
}

export type Change = {
  what: "Published" | "Saved changes to";
  key: string;
  at: string;
};

// What happened to the sections kept as settings. Each publish leaves an
// earlier version behind, so those are the times of publishing.
export function sectionChanges(
  rows: { id: string; key: string }[],
  versions: Stamp[],
  drafts: Stamp[],
): Change[] {
  const keys = new Map(rows.map((r) => [r.id, r.key]));
  const list: Change[] = [];
  const add = (what: Change["what"], stamps: Stamp[]) => {
    for (const s of stamps) {
      const key = s.table_name === "settings" && keys.get(s.row_id);
      if (key) list.push({ what, key, at: s.at });
    }
  };
  add("Published", versions);
  add("Saved changes to", drafts);
  // text styles are saved along with every section: only show them on their own
  return list.filter(
    (c) =>
      c.key !== "styles" ||
      !list.some(
        (o) =>
          o.key !== "styles" &&
          Math.abs(Date.parse(o.at) - Date.parse(c.at)) < 10_000,
      ),
  );
}

export function ago(at: string, now = Date.now()) {
  const seconds = (Date.parse(at) - now) / 1000;
  const units = [
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
  ] as const;
  const format = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  for (const [unit, size] of units)
    if (Math.abs(seconds) >= size)
      return format.format(Math.round(seconds / size), unit);
  return "just now";
}
