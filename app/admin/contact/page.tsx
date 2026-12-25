import { cleanContact } from "@/lib/site";
import SettingPage from "../SettingPage";
import SiteForm from "../SiteForm";

const boxes = [
  { key: "email", label: "Email that receives messages" },
  { key: "linkedin", label: "LinkedIn address (empty to hide)" },
  { key: "github", label: "GitHub address (empty to hide)" },
  { key: "location", label: "Location (empty to hide)" },
  { key: "status", label: "Green status line (empty to hide)" },
  { key: "heading", label: "Big heading (**words** are blue)" },
  { key: "text", label: "Text under it", long: true },
  { key: "formTitle", label: "Form heading" },
  { key: "formSub", label: "Line under the form heading" },
];

const lists = [
  {
    key: "topics",
    title: "Topic buttons",
    one: "topic",
    max: 6,
    blank: { label: "New topic", subject: "", prompt: "" },
    fields: [
      { key: "label", label: "Button text" },
      { key: "subject", label: "Email subject" },
      { key: "prompt", label: "Hint in the message box" },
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
      setting="contact"
      title="Contact details"
      saved={(await searchParams).saved}
      form={(stored, history) => {
        const { value } = cleanContact(stored);
        return (
          <SiteForm
            key={JSON.stringify(value)}
            setting="contact"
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
