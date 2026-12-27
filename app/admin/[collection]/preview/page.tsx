import Link from "next/link";
import Footer from "@/components/Footer";
import Nav from "@/components/Nav";
import { collections } from "@/lib/collections";
import { listDrafts, listRows, open, withDrafts } from "@/lib/content-db";
import { publishAll } from "../actions";
import { cleanButtons } from "@/lib/projects";
import { loadSetting } from "../../settings";
import { head } from "@/lib/site";
import { getPages } from "@/lib/site-server";
import LivePage from "./LivePage";
import "../../../gallery.css";

// The public page as it would look with the unpublished changes.
export default async function Preview({
  params,
  searchParams,
}: {
  params: Promise<{ collection: string }>;
  searchParams: Promise<{ id?: string; embed?: string }>;
}) {
  const { db, key } = await open((await params).collection);
  const { id, embed } = await searchParams;
  const [rows, drafts, buttons] = await Promise.all([
    listRows(db, key),
    listDrafts(db, key),
    loadSetting(db, "buttons"),
  ]);
  const shown = withDrafts(rows, drafts).filter(
    (r) => !r.deleted && (r.published || r.id === id),
  );
  const editing = rows.some((r) => r.id === id);
  const pages = await getPages();
  return (
    <>
      {!embed && (
        <div className="cms-preview">
          <span>Preview. Visitors cannot see this.</span>
          {rows.some((r) => drafts.has(r.id)) && (
            <form action={publishAll.bind(null, key)}>
              <button className="cms-button">Publish changes</button>
            </form>
          )}
          <Link
            href={editing ? `/admin/${key}/${id}` : `/admin/${key}`}
            className="cms-button cms-quiet"
          >
            Back to editing
          </Link>
        </div>
      )}
      {/* The menu is shown as on the site, but does not navigate here. */}
      <div className="cms-still">
        <Nav />
      </div>
      <LivePage
        collection={key}
        head={head(pages, key)}
        rows={shown}
        editing={id ?? null}
        buttons={cleanButtons(buttons.draft ?? buttons.row?.value).value}
      />
      <div className="cms-still">
        <Footer page={collections[key].path} />
      </div>
    </>
  );
}
