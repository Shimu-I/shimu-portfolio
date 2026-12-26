// The lists of a project that can be any length: its facts (Status, Timeline),
// highlight tiles and the sections of the "Read More" window. Stored as JSON.
export type Item = {
  id: string;
  name: string;
  text: string;
  // sections only: the tab it is also listed under, besides "Summary"
  tab?: string;
  // sections only: the highlight behind the heading; blue when not said
  color?: string;
};
// the highlights to pick from in the admin
export const highlightColours = [
  "blue",
  "teal",
  "purple",
  "pink",
  "green",
  "orange",
  "none",
] as const;
const colourOf = (value: unknown) => {
  const color = highlightColours.find((c) => c === value);
  return color && color !== "blue" ? { color } : {};
};
export type ListName = "facts" | "highlights" | "sections";

// The headings a project starts with, and the older column each one came from.
export const headings = [
  ["summary", "Overview"],
  ["tech_stack", "Tech Stack"],
  ["problem", "Problem Statement"],
  ["solution", "Solution"],
  ["features", "Key Features"],
  ["role", "My Role"],
  ["limitations", "Limitations"],
  ["future_work", "Future Work"],
  ["outcome", "Outcome"],
  ["extra1", "Challenges"],
  ["extra2", "What I Learned"],
] as const;

// the tab each standard section starts under
const tabs: Record<string, string> = {
  tech_stack: "How it works",
  problem: "How it works",
  solution: "How it works",
  features: "How it works",
  role: "How it works",
  limitations: "Results",
  future_work: "Results",
  outcome: "Results",
  extra1: "Learnings",
  extra2: "Learnings",
};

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
      ...(x?.tab ? { tab: String(x.tab).trim() } : {}),
      ...colourOf(x?.color),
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
  if (name === "highlights") return [];
  const old = (key: string) => String(row[key] ?? "").trim();
  return headings.map(([id, standard]) => ({
    id,
    name:
      id === "extra1" || id === "extra2"
        ? old(`${id}_title`) || standard
        : standard,
    text: old(id),
    ...(tabs[id] ? { tab: tabs[id] } : {}),
  }));
}

// The list as it is in the editor's boxes right now.
export function readList(data: FormData, name: string): string {
  const all = (part: string) => data.getAll(`${name}__${part}`).map(String);
  const ids = all("id");
  const names = all("name");
  const texts = all("text");
  const under = all("tab");
  return JSON.stringify(
    ids.map((id, i) => ({
      id,
      name: names[i] ?? "",
      // browsers send line ends as two characters
      text: (texts[i] ?? "").replace(/\r\n/g, "\n"),
      ...(under[i]?.trim() ? { tab: under[i].trim() } : {}),
      ...colourOf(data.get(`${name}__color_${id}`)),
    })),
  );
}
