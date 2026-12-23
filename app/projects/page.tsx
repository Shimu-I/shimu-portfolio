import Page from "@/components/Page";
import EntryList from "@/components/EntryList";
import { groupProjects, type Project } from "@/lib/projects";
import { fetchRows } from "@/lib/supabase";

export const revalidate = 60;

export default async function Projects() {
  const groups = groupProjects(await fetchRows<Project>("projects"));
  return (
    <Page>
      <h1>Projects</h1>
      {groups.map((group) => (
        <section key={group.title}>
          <h2>{group.title}</h2>
          <EntryList items={group.items} />
        </section>
      ))}
    </Page>
  );
}
