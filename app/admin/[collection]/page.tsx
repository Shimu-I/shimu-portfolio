import Link from "next/link";
import { collections } from "@/lib/collections";
import { listDrafts, listRows, open, withDrafts } from "@/lib/content-db";
import Shell from "../Shell";
import { destroy, keep, move, remove, restore, setVisible } from "./actions";
import Pending from "./Pending";
import Sortable from "./Sortable";
import SplitList from "./SplitList";

// What Publish will do to an entry.
const note = (draft: { published?: boolean; deleted?: boolean }) =>
  draft.deleted
    ? "will be deleted when you publish"
    : draft.published === false
      ? "will be hidden when you publish"
      : draft.published
        ? "will be shown when you publish"
        : "has unpublished changes";

export default async function List({
  params,
  searchParams,
}: {
  params: Promise<{ collection: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const { db, key, email } = await open((await params).collection);
  const { label, one, path } = collections[key];
  const [live, deleted, drafts] = await Promise.all([
    listRows(db, key),
    listRows(db, key, true),
    listDrafts(db, key),
  ]);
  const rows = withDrafts(live, drafts);
  const waiting = live.filter((r) => drafts.has(r.id)).length;
  const { saved } = await searchParams;
  return (
    <Shell email={email} here={`/admin/${key}`}>
      <h1>{label}</h1>
      <SplitList
        collection={key}
        src={`/admin/${key}/preview?embed=1&drag=1`}
        version={JSON.stringify([rows, [...drafts]])}
      >
        <div className="cms-actions">
          <Link href={`/admin/${key}/new`} className="cms-button">
            Add a {one}
          </Link>
          <Link href={`/admin/${key}/preview`} className="cms-button cms-quiet">
            Preview
          </Link>
          {key === "projects" && (
            <Link href="/admin/buttons" className="cms-button cms-quiet">
              Tab and filter buttons
            </Link>
          )}
          <Link href={path} prefetch={false} className="cms-button cms-quiet">
            View live page
          </Link>
        </div>
        {waiting > 0 ? (
          <Pending collection={key} count={waiting} />
        ) : (
          saved && (
            <p className="cms-note" role="status">
              Published. It is on your site now.
            </p>
          )
        )}
        {rows.length === 0 && <p className="cms-note">Nothing added yet.</p>}
        <Sortable
          collection={key}
          items={rows.map((r, i) => ({
            id: r.id,
            title: r.title,
            content: (
              <>
                <div className="cms-name">
                  <h2>{r.title}</h2>
                  <small>
                    {live.find((l) => l.id === r.id)!.published
                      ? "Visible"
                      : "Hidden"}
                    {drafts.has(r.id) && ` · ${note(drafts.get(r.id)!)}`}
                  </small>
                </div>
                <div className="cms-actions">
                  <form action={move.bind(null, key, r.id, -1)}>
                    <button
                      className="cms-button cms-quiet"
                      aria-label={`Move ${r.title} up`}
                      disabled={i === 0}
                    >
                      ↑
                    </button>
                  </form>
                  <form action={move.bind(null, key, r.id, 1)}>
                    <button
                      className="cms-button cms-quiet"
                      aria-label={`Move ${r.title} down`}
                      disabled={i === rows.length - 1}
                    >
                      ↓
                    </button>
                  </form>
                  <Link
                    href={`/admin/${key}/${r.id}`}
                    className="cms-button cms-quiet"
                  >
                    Edit
                  </Link>
                  <form action={setVisible.bind(null, key, r.id, !r.published)}>
                    <button className="cms-button cms-quiet">
                      {r.published ? "Hide" : "Show"}
                    </button>
                  </form>
                  {r.deleted ? (
                    <form action={keep.bind(null, key, r.id)}>
                      <button className="cms-button cms-quiet">
                        Undo delete
                      </button>
                    </form>
                  ) : (
                    <form action={remove.bind(null, key, r.id)}>
                      <button className="cms-button cms-quiet">Delete</button>
                    </form>
                  )}
                </div>
              </>
            ),
          }))}
        />
        {deleted.length > 0 && (
          <section className="cms-bin">
            <h2>Deleted</h2>
            <ul className="cms-rows">
              {deleted.map((r) => (
                <li key={r.id} className="cms-panel">
                  <h3>{r.title}</h3>
                  <div className="cms-actions">
                    <form action={restore.bind(null, key, r.id)}>
                      <button className="cms-button cms-quiet">
                        Undo delete
                      </button>
                    </form>
                    <details>
                      <summary>Delete for good</summary>
                      <form action={destroy.bind(null, key, r.id)}>
                        <button className="cms-button cms-danger">
                          Yes, remove it forever
                        </button>
                      </form>
                    </details>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}
      </SplitList>
    </Shell>
  );
}
