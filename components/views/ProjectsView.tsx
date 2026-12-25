import Page from "@/components/Page";
import ProjectGallery from "@/components/ProjectGallery";
import { fromRow, type ProjectRow } from "@/lib/projects";

// The Projects page, shared by the live site and the admin preview.
export default function ProjectsView({
  rows,
  focus,
}: {
  rows: ProjectRow[];
  focus?: string | null;
}) {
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
      <ProjectGallery projects={rows.map(fromRow)} focus={focus} />
    </Page>
  );
}
