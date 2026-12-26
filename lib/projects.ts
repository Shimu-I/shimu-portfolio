import { commas } from "./home";
import { headings, listOf, type Item } from "./project-lists";

// The tab and filter buttons over the projects. Edited at /admin/buttons.
export type Button = { id: string; name: string };
export type Buttons = {
  tabs: Button[];
  // the tab that is open when the page loads
  open: string;
  filters: Button[];
};

export const defaultButtons: Buttons = {
  tabs: [
    { id: "research", name: "Research Projects" },
    { id: "software", name: "Software Projects" },
    { id: "thesis", name: "Thesis" },
  ],
  open: "software",
  filters: [
    { id: "research", name: "Research" },
    { id: "ml", name: "ML / AI" },
    { id: "vision", name: "Computer Vision" },
    { id: "software", name: "Software" },
    { id: "others", name: "Others" },
  ],
};

// Makes anything that was typed or stored safe to draw.
export function cleanButtons(input: unknown): {
  value: Buttons;
  error?: string;
} {
  const from = { ...defaultButtons, ...(input as Partial<Buttons>) };
  // Projects remember a button by its id, so renaming one keeps them there.
  const clean = (list: unknown, max: number) => {
    const out: Button[] = [];
    for (const b of (Array.isArray(list) ? list : []).slice(0, max)) {
      const name = String(b?.name ?? "")
        .trim()
        .slice(0, 40);
      if (!name) continue;
      const wanted =
        String(b?.id ?? "")
          .toLowerCase()
          .replace(/[^a-z0-9-]/g, "") ||
        name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "") ||
        "button";
      let id = wanted;
      for (let n = 2; out.some((x) => x.id === id); n++) id = `${wanted}-${n}`;
      out.push({ id, name });
    }
    return out;
  };
  const tabs = clean(from.tabs, 6);
  const error = tabs.length ? undefined : "Keep at least one tab.";
  if (!tabs.length) tabs.push(...defaultButtons.tabs);
  const open = tabs.some((t) => t.id === from.open) ? from.open : tabs[0].id;
  return { value: { tabs, open, filters: clean(from.filters, 12) }, error };
}

export type Section = Item;

export const SCROLL_UNDER = "Scroll under the tabs";
export const WHOLE_SCROLL = "Scroll the whole window";
export type Project = {
  id: string;
  tab: string;
  filters: string[];
  title: string;
  label: string;
  subtitle: string;
  tags: string[];
  image: string;
  // An uploaded picture, as opposed to the drawn artwork.
  photo: boolean;
  code: string;
  more: string;
  // the words on the two links; empty for the usual ones
  codeText: string;
  moreText: string;
  // long section text scrolls the whole window, not just the part under the tabs
  wholeScroll: boolean;
  // shown at the top of the window, such as Status and Timeline
  facts: Item[];
  // the tiles under the banner
  highlights: Item[];
  sections: Section[];
};

// A row of the Supabase "projects" table.
export type ProjectRow = {
  id: string;
  category: string;
  // filter ids, separated by commas
  filters?: string | null;
  title: string;
  url: string | null;
  subtitle?: string | null;
  label?: string | null;
  demo_url?: string | null;
  code_text?: string | null;
  more_text?: string | null;
  text_scroll?: string | null;
  // JSON lists, see project-lists.ts
  facts?: string | null;
  sections?: string | null;
  highlights?: string | null;
  extra1_title?: string | null;
  extra2_title?: string | null;
  tags?: string | null;
  image?: string | null;
} & Partial<Record<(typeof headings)[number][0], string | null>>;

const fallbackLabel: Record<string, string> = {
  research: "Research project",
  software: "Software project",
  thesis: "Thesis",
};

export function fromRow(row: ProjectRow, buttons = defaultButtons): Project {
  // a project whose tab was removed moves to the first one
  const { id: tab, name } =
    buttons.tabs.find((t) => t.id === row.category) ?? buttons.tabs[0];
  const kind = fallbackLabel[tab] ?? name;
  const tags = commas(row.tags ?? "");
  const sections = listOf("sections", row).map((s, i) => ({
    ...s,
    name: s.name.trim() || `Section ${i + 1}`,
    text:
      s.text.trim() ||
      (s.id === "tech_stack" ? tags.map((t) => `- ${t}`).join("\n") : ""),
  }));
  return {
    id: row.id,
    tab,
    filters: commas(row.filters ?? ""),
    title: row.title,
    label: row.label || kind,
    subtitle: row.subtitle || sections[0]?.text || kind,
    tags,
    image: row.image || "/projects/analyst.svg",
    photo: !!row.image && !row.image.startsWith("/projects/"),
    code: row.url ?? "",
    more: row.demo_url ?? "",
    codeText: row.code_text?.trim() ?? "",
    moreText: row.more_text?.trim() ?? "",
    wholeScroll: row.text_scroll === WHOLE_SCROLL,
    facts: listOf("facts", row),
    highlights: listOf("highlights", row),
    sections,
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
