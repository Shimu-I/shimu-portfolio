import Page from "@/components/Page";
import ProjectGallery from "@/components/ProjectGallery";
import { projects } from "@/lib/content";
import { fromRow, type ProjectRow } from "@/lib/projects";
import { fetchRows } from "@/lib/supabase";
import "../gallery.css";

export const metadata = { title: "Projects | Jasmin Sultana Shimu" };
export const revalidate = 60;

export default async function Projects() {
  const rows = await fetchRows<ProjectRow>("projects");
  // "Test project" was only a connection check.
  const added = rows.filter((r) => r.title !== "Test project").map(fromRow);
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
      <ProjectGallery projects={[...projects, ...added]} />
    </Page>
  );
}
