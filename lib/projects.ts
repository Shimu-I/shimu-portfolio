export const categories = {
  research: "Research projects",
  software: "Software projects",
  thesis: "Undergraduate thesis",
} as const;
export type Entry = {
  id: string;
  title: string;
  summary: string;
  url: string | null;
};
export type Project = Entry & { category: keyof typeof categories };

export function groupProjects(projects: Project[]) {
  return Object.entries(categories).map(([key, title]) => ({
    title,
    items: projects.filter((p) => p.category === key),
  }));
}
