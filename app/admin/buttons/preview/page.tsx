import Link from "next/link";
import Footer from "@/components/Footer";
import Nav from "@/components/Nav";
import { requireAdmin } from "@/lib/auth";
import { listDrafts, listRows, withDrafts } from "@/lib/content-db";
import { cleanButtons, type ProjectRow } from "@/lib/projects";
import { loadSetting } from "../../settings";
import { head } from "@/lib/site";
import { getPages } from "@/lib/site-server";
import LiveButtons from "./LiveButtons";
import "../../../gallery.css";

export default async function Preview({
  searchParams,
}: {
  searchParams: Promise<{ embed?: string }>;
}) {
  const { db } = await requireAdmin();
  const [rows, drafts, { row, draft }] = await Promise.all([
    listRows(db, "projects"),
    listDrafts(db, "projects"),
    loadSetting(db, "buttons"),
  ]);
  const shown = withDrafts(rows, drafts).filter(
    (r) => !r.deleted && r.published,
  );
  const pages = await getPages();
  return (
    <>
      {!(await searchParams).embed && (
        <div className="cms-preview">
          <span>Preview. Visitors cannot see this.</span>
          <Link href="/admin/buttons" className="cms-button">
            Back to editing
          </Link>
        </div>
      )}
      <div className="cms-still">
        <Nav />
      </div>
      <LiveButtons
        head={head(pages, "projects")}
        rows={shown as unknown as ProjectRow[]}
        buttons={cleanButtons(draft ?? row?.value).value}
      />
      <div className="cms-still">
        <Footer page="/projects" />
      </div>
    </>
  );
}
