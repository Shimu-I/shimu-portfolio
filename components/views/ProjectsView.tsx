import Page from "@/components/Page";
import ProjectGallery from "@/components/ProjectGallery";
import { fromRow, type Buttons, type ProjectRow } from "@/lib/projects";

// The Projects page, shared by the live site and the admin preview.
export default function ProjectsView({
  rows,
  buttons,
  focus,
  reading,
}: {
  rows: ProjectRow[];
  buttons: Buttons;
  focus?: string | null;
  reading?: { id: string; section: number } | null;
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
      <ProjectGallery
        projects={rows.map((r) => fromRow(r, buttons))}
        buttons={buttons}
        focus={focus}
        reading={reading}
      />
    </Page>
  );
}
