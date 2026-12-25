import { requireAdmin } from "@/lib/auth";
import { cleanMenu } from "@/lib/site";
import PreviewBar from "../../PreviewBar";
import { loadSetting } from "../../settings";
import LiveMenu from "./LiveMenu";

export default async function Preview({
  searchParams,
}: {
  searchParams: Promise<{ embed?: string }>;
}) {
  const { db } = await requireAdmin();
  const { row, draft } = await loadSetting(db, "menu");
  return (
    <>
      {!(await searchParams).embed && <PreviewBar back="/admin/menu" />}
      <LiveMenu menu={cleanMenu(draft ?? row?.value).value} />
    </>
  );
}
