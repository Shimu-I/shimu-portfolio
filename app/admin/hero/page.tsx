import { requireAdmin } from "@/lib/auth";
import { fail } from "@/lib/content-db";
import { cleanHero } from "@/lib/hero";
import Shell from "../Shell";
import { discardHero, useHeroVersion } from "./actions";
import { loadHero } from "./data";
import HeroForm from "./HeroForm";

const messages: Record<string, string> = {
  published: "Published. It is on your site now.",
  draft: "Saved. Visitors do not see this until you publish.",
  restored: "Earlier version loaded. Publish to put it on your site.",
};

export default async function HeroPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const { db, email } = await requireAdmin();
  const { row, draft } = await loadHero(db);
  let versions: { id: number; created_at: string }[] = [];
  if (row) {
    const history = await db
      .from("revisions")
      .select("id, created_at")
      .eq("table_name", "settings")
      .eq("row_id", row.id)
      .order("id", { ascending: false })
      .limit(10);
    fail(history.error);
    versions = history.data ?? [];
  }
  const saved = messages[(await searchParams).saved ?? ""];
  const when = new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Dhaka",
  });
  const { hero } = cleanHero(draft ?? row?.value);

  return (
    <Shell email={email} here="/admin/hero">
      <div className="cms-page">
        <h1>Hero section</h1>
        {saved && (
          <p className="cms-note" role="status">
            {saved}
          </p>
        )}
        {draft !== undefined && (
          <div className="cms-note cms-actions">
            <span>You are seeing changes that are not published yet.</span>
            <form action={discardHero}>
              <button className="cms-button cms-quiet">Discard them</button>
            </form>
          </div>
        )}
        <HeroForm key={JSON.stringify(hero)} hero={hero}>
          {versions.length > 0 && (
            <section className="cms-bin">
              <h2>Earlier versions</h2>
              <ul className="cms-rows">
                {versions.map((v) => (
                  <li key={v.id} className="cms-panel">
                    <small>{when.format(new Date(v.created_at))}</small>
                    <form action={useHeroVersion.bind(null, v.id)}>
                      <button className="cms-button cms-quiet">
                        Use this version
                      </button>
                    </form>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </HeroForm>
      </div>
    </Shell>
  );
}
