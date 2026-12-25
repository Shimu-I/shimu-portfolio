import ProjectsView from "@/components/views/ProjectsView";
import { cleanButtons, type ProjectRow } from "@/lib/projects";
import { fetchRows, fetchSetting } from "@/lib/supabase";
import "../gallery.css";

export const metadata = { title: "Projects | Jasmin Sultana Shimu" };
export const revalidate = 60;

export default async function Projects() {
  const [rows, buttons] = await Promise.all([
    fetchRows<ProjectRow>("projects"),
    fetchSetting("buttons"),
  ]);
  return <ProjectsView rows={rows} buttons={cleanButtons(buttons).value} />;
}
