import Link from "next/link";
import { fail } from "@/lib/content-db";
import { requireAdmin } from "@/lib/auth";
import { discardSetting, useSettingVersion } from "./settings-actions";
import { settingDraft, settingRow, type SettingKey } from "./settings";
import Shell from "./Shell";

const messages: Record<string, string> = {
  published: "Published. It is on your site now.",
  draft: "Saved. Visitors do not see this until you publish.",
  restored: "Earlier version loaded. Publish to put it on your site.",
};

const siteSettings: [SettingKey, string][] = [
  ["menu", "Menu"],
  ["contact", "Contact details"],
  ["pages", "Page titles & theme"],
  ["footer", "Footer"],
  ["cv", "CV file"],
];

// The frame around an editor: what was saved, what is waiting, and history.
export default async function SettingPage({
  setting,
  title,
  saved,
  form,
  here,
}: {
  // the menu entry to light up
  here?: string;
  setting: SettingKey;
  title: string;
  saved?: string;
  form: (value: unknown, history: React.ReactNode) => React.ReactNode;
}) {
  const { db, email } = await requireAdmin();
  const row = await settingRow(db, setting);
  let draft: unknown;
  let versions: { id: number; created_at: string }[] = [];
  if (row) {
    const [waiting, history] = await Promise.all([
      settingDraft(db, row.id),
      db
        .from("revisions")
        .select("id, created_at")
        .eq("table_name", "settings")
        .eq("row_id", row.id)
        .order("id", { ascending: false })
        .limit(10),
    ]);
    fail(history.error);
    draft = waiting;
    versions = history.data ?? [];
  }
  const when = new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Dhaka",
  });
  const message = messages[saved ?? ""];

  return (
    <Shell
      email={email}
      here={
        here ??
        (siteSettings.some(([key]) => key === setting)
          ? "/admin/menu"
          : `/admin/${setting}`)
      }
    >
      <div className="cms-page">
        <h1>{title}</h1>
        {siteSettings.some(([key]) => key === setting) && (
          <nav className="cms-tabs" aria-label="Site settings">
            {siteSettings.map(([key, name]) => (
              <Link
                key={key}
                href={`/admin/${key}`}
                className="cms-button cms-quiet"
                aria-current={key === setting ? "page" : undefined}
              >
                {name}
              </Link>
            ))}
          </nav>
        )}
        {message && (
          <p className="cms-note" role="status">
            {message}
          </p>
        )}
        {draft !== undefined && (
          <div className="cms-note cms-actions">
            <span>You are seeing changes that are not published yet.</span>
            <form action={discardSetting.bind(null, setting)}>
              <button className="cms-button cms-quiet">Discard them</button>
            </form>
          </div>
        )}
        {form(
          draft ?? row?.value,
          versions.length > 0 && (
            <section className="cms-bin">
              <h2>Earlier versions</h2>
              <ul className="cms-rows">
                {versions.map((v) => (
                  <li key={v.id} className="cms-panel">
                    <small>{when.format(new Date(v.created_at))}</small>
                    <form action={useSettingVersion.bind(null, setting, v.id)}>
                      <button className="cms-button cms-quiet">
                        Use this version
                      </button>
                    </form>
                  </li>
                ))}
              </ul>
            </section>
          ),
        )}
      </div>
    </Shell>
  );
}
