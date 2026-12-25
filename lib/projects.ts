export const filters = [
  "All",
  "Research",
  "ML / AI",
  "Computer Vision",
  "Software",
  "Others",
] as const;
export type Filter = (typeof filters)[number];

export type Link = { label: string; url: string };
export type Project = {
  title: string;
  subtitle: string;
  summary: string;
  tags: string[];
  groups: Filter[];
  image: string;
  links: Link[];
};

// A row of the Supabase "projects" table. tags and image are optional columns.
export type ProjectRow = {
  category: "research" | "software" | "thesis";
  title: string;
  summary: string;
  url: string | null;
  tags?: string | null;
  image?: string | null;
};

export function fromRow(row: ProjectRow): Project {
  const research = row.category !== "software";
  return {
    title: row.title,
    subtitle: research ? "Research project" : "Software project",
    summary: row.summary,
    tags: (row.tags ?? "")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean),
    groups: [research ? "Research" : "Software"],
    image: row.image || "/projects/analyst.svg",
    links: row.url ? [{ label: "View project", url: row.url }] : [],
  };
}

export const inFilter = (projects: Project[], filter: Filter) =>
  filter === "All"
    ? projects
    : projects.filter((p) => p.groups.includes(filter));
