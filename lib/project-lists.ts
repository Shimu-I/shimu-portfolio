// The two lists of a project that can be any length: its facts (Status,
// Timeline) and the sections of the "Read More" window. Each is stored as JSON.
export type Item = { id: string; name: string; text: string };
export type ListName = "facts" | "sections";

// The headings a project starts with, and the older column each one came from.
export const headings = [
  ["summary", "Overview"],
  ["tech_stack", "Tech Stack"],
  ["problem", "Problem Statement"],
  ["solution", "Solution"],
  ["features", "Key Features"],
  ["limitations", "Limitations"],
  ["future_work", "Future Work"],
  ["outcome", "Outcome"],
  ["extra1", "Challenges"],
  ["extra2", "What I Learned"],
] as const;

export const MAX_ITEMS = 30;

// The stored list, or null when nothing has been stored yet.
export function parseList(value: unknown): Item[] | null {
  if (typeof value !== "string" || !value) return null;
  try {
    const list: unknown = JSON.parse(value);
    if (!Array.isArray(list)) return null;
    return list.map((x, i) => ({
      id: String(x?.id || `item-${i}`),
      name: String(x?.name ?? ""),
      text: String(x?.text ?? ""),
    }));
  } catch {
    return null;
  }
}

// What a project has: its own list, or else the standard one.
export function listOf(name: ListName, row: Record<string, unknown>): Item[] {
  const stored = parseList(row[name]);
  if (stored) return stored;
  if (name === "facts")
    return [
      { id: "status", name: "Status", text: "" },
      { id: "timeline", name: "Timeline", text: "" },
    ];
  const old = (key: string) => String(row[key] ?? "").trim();
  return headings.map(([id, standard]) => ({
    id,
    name:
      id === "extra1" || id === "extra2"
        ? old(`${id}_title`) || standard
        : standard,
    text: old(id),
  }));
}

// The list as it is in the editor's boxes right now.
export function readList(data: FormData, name: string): string {
  const all = (part: string) => data.getAll(`${name}__${part}`).map(String);
  const ids = all("id");
  const names = all("name");
  const texts = all("text");
  return JSON.stringify(
    ids.map((id, i) => ({
      id,
      name: names[i] ?? "",
      // browsers send line ends as two characters
      text: (texts[i] ?? "").replace(/\r\n/g, "\n"),
    })),
  );
}
