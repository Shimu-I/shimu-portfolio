export const tabs = [
  ["research", "Research Projects"],
  ["software", "Software Projects"],
  ["thesis", "Thesis"],
] as const;
export type Tab = (typeof tabs)[number][0];

// The headings of the "Read More" window, and the column each one reads.
const headings = [
  ["summary", "Overview"],
  ["problem", "Problem Statement"],
  ["solution", "Solution"],
  ["features", "Key Features"],
  ["limitations", "Limitations"],
  ["future_work", "Future Work"],
  ["outcome", "Outcome"],
  ["tech_stack", "Tech Stack"],
] as const;

export type Section = { name: string; text: string };
export type Project = {
  id: string;
  tab: Tab;
  title: string;
  label: string;
  subtitle: string;
  tags: string[];
  image: string;
  // An uploaded picture, as opposed to the drawn artwork.
  photo: boolean;
  code: string;
  more: string;
  sections: Section[];
};

// A row of the Supabase "projects" table.
export type ProjectRow = {
  id: string;
  category: Tab;
  title: string;
  url: string | null;
  subtitle?: string | null;
  label?: string | null;
  demo_url?: string | null;
  tags?: string | null;
  image?: string | null;
} & Partial<Record<(typeof headings)[number][0], string | null>>;

const fallbackLabel: Record<Tab, string> = {
  research: "Research project",
  software: "Software project",
  thesis: "Thesis",
};

export function fromRow(row: ProjectRow): Project {
  const tab = row.category in fallbackLabel ? row.category : "software";
  const tags = (row.tags ?? "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
  const sections = headings.map(([column, name]) => {
    let text = (row[column] ?? "").trim();
    if (column === "tech_stack" && !text)
      text = tags.map((t) => `- ${t}`).join("\n");
    return { name, text };
  });
  return {
    id: row.id,
    tab,
    title: row.title,
    label: row.label || fallbackLabel[tab],
    subtitle: row.subtitle || row.summary || fallbackLabel[tab],
    tags,
    image: row.image || "/projects/analyst.svg",
    photo: !!row.image && !row.image.startsWith("/projects/"),
    code: row.url ?? "",
    more: row.demo_url ?? "",
    sections: sections.filter((s) => s.text),
  };
}

// Lines starting with "-" or "•" are bullet points; the rest are paragraphs.
export function blocks(text: string) {
  const out: ({ text: string } | { items: string[] })[] = [];
  for (const line of text.split("\n").map((l) => l.trim())) {
    if (!line) continue;
    const bullet = /^[-•]\s*(.+)/.exec(line)?.[1];
    const last = out.at(-1);
    if (!bullet) out.push({ text: line });
    else if (last && "items" in last) last.items.push(bullet);
    else out.push({ items: [bullet] });
  }
  return out;
}
