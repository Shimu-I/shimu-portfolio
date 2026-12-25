import { cleanCv } from "@/lib/cv";
import SettingPage from "../SettingPage";
import CvForm from "./CvForm";

export default async function CvSettings({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  return (
    <SettingPage
      setting="cv"
      here="/admin/footer"
      title="CV file"
      saved={(await searchParams).saved}
      form={(stored, history) => {
        const { file } = cleanCv(stored).value;
        return (
          <CvForm key={file} saved={file}>
            {history}
          </CvForm>
        );
      }}
    />
  );
}
