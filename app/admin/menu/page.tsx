import { cleanMenu } from "@/lib/site";
import SettingPage from "../SettingPage";
import SiteForm from "../SiteForm";

const boxes = [{ key: "logo", label: "Letters in the corner" }];

const lists = [
  {
    key: "links",
    title: "Menu items",
    one: "menu item",
    max: 8,
    blank: { label: "New", url: "/#education" },
    fields: [
      { key: "label", label: "Name" },
      {
        key: "url",
        label: "Goes to (/cv, /#education or https://...)",
      },
    ],
  },
];

export default async function Settings({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  return (
    <SettingPage
      setting="menu"
      title="Menu"
      saved={(await searchParams).saved}
      form={(stored, history) => {
        const { value } = cleanMenu(stored);
        return (
          <SiteForm
            key={JSON.stringify(value)}
            setting="menu"
            saved={value}
            boxes={boxes}
            lists={lists}
          >
            {history}
          </SiteForm>
        );
      }}
    />
  );
}
