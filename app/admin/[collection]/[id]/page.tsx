import Link from "next/link";
import { notFound } from "next/navigation";
import { collections, toValues } from "@/lib/collections";
import { fail, listDrafts, open } from "@/lib/content-db";
import { cleanButtons } from "@/lib/projects";
import { loadSetting } from "../../settings";
import Shell from "../../Shell";
import { discard, useVersion } from "../actions";
import EditForm from "./EditForm";

const messages: Record<string, string> = {
  published: "Published. It is on your site now.",
  draft: "Saved. Visitors do not see this until you publish.",
  restored: "Earlier version loaded. Publish to put it on your site.",
};

export default async function Edit({
  params,
  searchParams,
}: {
  params: Promise<{ collection: string; id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const { collection, id } = await params;
  const isNew = id === "new";
  const { db, key, email } = await open(collection, isNew ? undefined : id);
  const { one } = collections[key];

  let row: Record<string, unknown> = {};
  let draft: object | undefined;
  let versions: {
    id: number;
    created_at: string;
    snapshot: { title: string };
  }[] = [];
  let buttons: Awaited<ReturnType<typeof loadSetting>>;
  if (isNew) buttons = await loadSetting(db, "buttons");
  else {
    const [found, drafts, history, choices] = await Promise.all([
      db.from(key).select("*").eq("id", id).maybeSingle(),
      listDrafts(db, key),
      db
        .from("revisions")
        .select("id, created_at, snapshot")
        .eq("table_name", key)
        .eq("row_id", id)
        .order("id", { ascending: false })
        .limit(10),
      loadSetting(db, "buttons"),
    ]);
    buttons = choices;
    fail(found.error);
    if (!found.data) notFound();
    row = found.data;
    draft = drafts.get(id);
    fail(history.error);
    versions = history.data ?? [];
  }
  const saved = messages[(await searchParams).saved ?? ""];
  const when = new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Dhaka",
  });

  return (
    <Shell email={email} here={`/admin/${key}`}>
      <div className="cms-page">
        <Link href={`/admin/${key}`} className="cms-back">
          ← All {key}
        </Link>
        <h1>
          {isNew ? "Add" : "Edit"} {one[0].toUpperCase() + one.slice(1)}
        </h1>
        {saved && (
          <p className="cms-note" role="status">
            {saved}
          </p>
        )}
        {draft && (
          <div className="cms-note cms-actions">
            <span>You are seeing changes that are not published yet.</span>
            <form action={discard.bind(null, key, id)}>
              <button className="cms-button cms-quiet">Discard them</button>
            </form>
          </div>
        )}
        <EditForm
          key={JSON.stringify([row, draft])}
          collection={key}
          id={isNew ? null : id}
          values={toValues(key, { ...row, ...draft })}
          choices={cleanButtons(buttons.draft ?? buttons.row?.value).value}
        >
          {versions.length > 0 && (
            <section className="cms-bin">
              <h2>Earlier Versions</h2>
              <ul className="cms-rows">
                {versions.map((v) => (
                  <li key={v.id} className="cms-panel">
                    <div>
                      <h3>{v.snapshot.title}</h3>
                      <small>{when.format(new Date(v.created_at))}</small>
                    </div>
                    <form action={useVersion.bind(null, key, id, v.id)}>
                      <button className="cms-button cms-quiet">
                        Use this version
                      </button>
                    </form>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </EditForm>
      </div>
    </Shell>
  );
}
