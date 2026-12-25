import Page from "@/components/Page";
import { accent } from "@/components/accent";
import { defaultPages, head as defaultHead, type Head } from "@/lib/site";
import ProjectGallery from "@/components/ProjectGallery";
import { fromRow, type Buttons, type ProjectRow } from "@/lib/projects";

// The Projects page, shared by the live site and the admin preview.
export default function ProjectsView({
  rows,
  buttons,
  focus,
  reading,
  head = defaultHead(defaultPages, "projects"),
}: {
  head?: Head;
  rows: ProjectRow[];
  buttons: Buttons;
  focus?: string | null;
  reading?: { id: string; section: number } | null;
}) {
  return (
    <Page
      id="projects"
      tag={head.label}
      title={accent(head.heading)}
      intro={head.intro}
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
