import ProjectsView from "@/components/views/ProjectsView";
import type { ProjectRow } from "@/lib/projects";
import { fetchRows } from "@/lib/supabase";
import "../gallery.css";

export const metadata = { title: "Projects | Jasmin Sultana Shimu" };
export const revalidate = 60;

export default async function Projects() {
  return <ProjectsView rows={await fetchRows<ProjectRow>("projects")} />;
}
