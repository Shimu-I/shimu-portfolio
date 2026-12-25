import { cleanPages } from "@/lib/site";
import SettingPage from "../SettingPage";
import SiteForm from "../SiteForm";

const boxes = [
  { heading: "Whole site" },
  { key: "siteTitle", label: "Browser tab title of the Home page" },
  { key: "description", label: "Description for search engines", long: true },
  {
    key: "theme",
    label: "Theme a new visitor sees",
    options: ["dark", "light"],
  },
  ...[
    ["projects", "Projects page"],
    ["cv", "CV page"],
    ["certificates", "Certificates page"],
    ["contact", "Contact page"],
  ].flatMap(([p, name]) => [
    { heading: name },
    { key: `${p}Tab`, label: `${name}: browser tab title` },
    { key: `${p}Label`, label: `${name}: small label` },
    { key: `${p}Heading`, label: `${name}: heading (**words** are blue)` },
    { key: `${p}Intro`, label: `${name}: line under the heading`, long: true },
  ]),
];

export default async function Settings({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  return (
    <SettingPage
      setting="pages"
      title="Page titles & theme"
      saved={(await searchParams).saved}
      form={(stored, history) => {
        const { value } = cleanPages(stored);
        return (
          <SiteForm
            key={JSON.stringify(value)}
            setting="pages"
            saved={value}
            boxes={boxes}
          >
            {history}
          </SiteForm>
        );
      }}
    />
  );
}
