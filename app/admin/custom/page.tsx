import { cleanOwn } from "@/lib/own";
import SettingPage from "../SettingPage";
import OwnForm from "./OwnForm";

export default async function OwnSettings({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  return (
    <SettingPage
      setting="custom"
      title="Your own sections"
      saved={(await searchParams).saved}
      form={(stored, history) => {
        const { value } = cleanOwn(stored);
        return (
          <OwnForm key={JSON.stringify(value)} saved={value}>
            {history}
          </OwnForm>
        );
      }}
    />
  );
}
