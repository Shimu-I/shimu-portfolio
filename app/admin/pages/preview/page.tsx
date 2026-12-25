import Nav from "@/components/Nav";
import { requireAdmin } from "@/lib/auth";
import { cleanPages } from "@/lib/site";
import PreviewBar from "../../PreviewBar";
import { loadSetting } from "../../settings";
import LivePages from "./LivePages";

export default async function Preview({
  searchParams,
}: {
  searchParams: Promise<{ embed?: string }>;
}) {
  const { db } = await requireAdmin();
  const { row, draft } = await loadSetting(db, "pages");
  return (
    <>
      {!(await searchParams).embed && <PreviewBar back="/admin/pages" />}
      <div className="cms-still">
        <Nav />
      </div>
      <LivePages pages={cleanPages(draft ?? row?.value).value} />
    </>
  );
}
