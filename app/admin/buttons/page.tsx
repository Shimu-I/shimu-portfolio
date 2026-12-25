import Link from "next/link";
import { cleanButtons } from "@/lib/projects";
import SettingPage from "../SettingPage";
import ButtonsForm from "./ButtonsForm";

export default async function ProjectButtons({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  return (
    <SettingPage
      setting="buttons"
      here="/admin/projects"
      title="Project buttons"
      saved={(await searchParams).saved}
      form={(stored, history) => {
        const { value } = cleanButtons(stored);
        return (
          <ButtonsForm key={JSON.stringify(value)} saved={value}>
            <Link href="/admin/projects" className="cms-back">
              ← All projects
            </Link>
            {history}
          </ButtonsForm>
        );
      }}
    />
  );
}
