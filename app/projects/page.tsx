import { head } from "@/lib/site";
import { getPages } from "@/lib/site-server";
import ProjectsView from "@/components/views/ProjectsView";
import { cleanButtons, type ProjectRow } from "@/lib/projects";
import { fetchRows, fetchSetting } from "@/lib/supabase";
import "../gallery.css";

export async function generateMetadata() {
  return { title: (await getPages()).projectsTab };
}
export const revalidate = 60;

export default async function Projects() {
  const [rows, buttons, pages] = await Promise.all([
    fetchRows<ProjectRow>("projects"),
    fetchSetting("buttons"),
    getPages(),
  ]);
  return (
    <ProjectsView
      head={head(pages, "projects")}
      rows={rows}
      buttons={cleanButtons(buttons).value}
    />
  );
}
