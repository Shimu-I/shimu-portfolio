import Page from "@/components/Page";
import EntryList from "@/components/EntryList";
import { groupProjects, type Project } from "@/lib/projects";
import { fetchRows } from "@/lib/supabase";

export const metadata = { title: "Projects | Jasmin Sultana Shimu" };
export const revalidate = 60;

export default async function Projects() {
  const groups = groupProjects(await fetchRows<Project>("projects"));
  return (
    <Page
      id="projects"
      tag="Projects"
      title={
        <>
          Research &amp; <em>projects</em>
        </>
      }
      intro="My research, software projects and undergraduate thesis."
    >
      <div className="ct-body">
        {groups.map((group) => (
          <section key={group.title} className="ct-spot ct-panel">
            <h2>{group.title}</h2>
            <EntryList items={group.items} />
          </section>
        ))}
      </div>
    </Page>
  );
}
