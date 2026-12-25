import { cleanHome } from "@/lib/home";
import SettingPage from "../SettingPage";
import HomeForm from "./HomeForm";

export default async function HomeSections({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  return (
    <SettingPage
      setting="home"
      title="Home Sections"
      saved={(await searchParams).saved}
      form={(stored, history) => {
        const { value } = cleanHome(stored);
        return (
          <HomeForm key={JSON.stringify(value)} saved={value}>
            {history}
          </HomeForm>
        );
      }}
    />
  );
}
