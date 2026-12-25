import { cleanFooter } from "@/lib/footer";
import SettingPage from "../SettingPage";
import FooterForm from "./FooterForm";
import { snowPages } from "./snowPages";

export default async function FooterSettings({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const pages = await snowPages();
  return (
    <SettingPage
      setting="footer"
      title="Footer"
      saved={(await searchParams).saved}
      form={(stored, history) => {
        const { value } = cleanFooter(stored);
        return (
          <FooterForm key={JSON.stringify(value)} saved={value} pages={pages}>
            {history}
          </FooterForm>
        );
      }}
    />
  );
}
