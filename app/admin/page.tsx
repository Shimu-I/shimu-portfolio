/* eslint-disable @next/next/no-img-element -- small local artwork */
import Link from "next/link";
import { ago, recent, sectionChanges } from "@/lib/activity";
import { requireAdmin } from "@/lib/auth";
import { fail, listRows } from "@/lib/content-db";
import { areas } from "./areas";
import Icon, { type IconName } from "./Icon";
import Shell from "./Shell";

const art: Record<string, string> = {
  hero: "hero",
  sections: "sections",
  projects: "projects",
  certificates: "certificates",
  settings: "settings",
  own: "own",
  messages: "messages",
  analytics: "analytics",
};

// where each settings section is edited, and whose logo it wears
const sections: Record<string, [string, IconName, string]> = {
  hero: ["Hero", "hero", "/admin/hero"],
  home: ["Home sections", "sections", "/admin/home"],
  custom: ["Your own sections", "own", "/admin/custom"],
  menu: ["Menu", "settings", "/admin/menu"],
  contact: ["Contact details", "settings", "/admin/contact"],
  pages: ["Page titles & theme", "settings", "/admin/pages"],
  footer: ["Footer", "settings", "/admin/footer"],
  cv: ["CV file", "settings", "/admin/cv"],
  buttons: ["Project buttons", "projects", "/admin/buttons"],
  styles: ["Text styles", "edit", "/admin/hero"],
};

const actions: [IconName, string, string][] = [
  ["plus", "Add new project", "/admin/projects/new"],
  ["plus", "Add certificate", "/admin/certificates/new"],
  ["eye", "Preview projects", "/admin/projects/preview"],
  ["eye", "Preview certificates", "/admin/certificates/preview"],
];

export default async function Dashboard() {
  const { db, email, lastLogin } = await requireAdmin();
  const [projects, certificates, binned, moreBinned, versions, drafts, rows] =
    await Promise.all([
      listRows(db, "projects"),
      listRows(db, "certificates"),
      listRows(db, "projects", true),
      listRows(db, "certificates", true),
      db
        .from("revisions")
        .select("table_name, row_id, at:created_at")
        .order("id", { ascending: false })
        .limit(40),
      db.from("drafts").select("table_name, row_id, at:updated_at"),
      db.from("settings").select("id, key"),
    ]);
  fail(versions.error);
  fail(drafts.error);
  fail(rows.error);
  const counts: Record<string, number> = {
    Projects: projects.length,
    Certificates: certificates.length,
  };
  const items = recent(
    {
      projects: [...projects, ...binned] as never,
      certificates: [...certificates, ...moreBinned] as never,
    },
    versions.data ?? [],
    drafts.data ?? [],
    8,
  ).map((a) => ({
    text: `${a.what} ${a.key.slice(0, -1)}: ${a.title}`,
    icon: a.key as IconName,
    href: a.what === "Deleted" ? `/admin/${a.key}` : `/admin/${a.key}/${a.id}`,
    at: a.at,
  }));
  const changed = sectionChanges(
    rows.data ?? [],
    versions.data ?? [],
    drafts.data ?? [],
  )
    .filter((c) => sections[c.key])
    .map((c) => {
      const [name, icon, href] = sections[c.key];
      return { text: `${c.what} ${name}`, icon, href, at: c.at };
    });
  const activity = [...items, ...changed]
    .sort((a, b) => Date.parse(b.at) - Date.parse(a.at))
    .slice(0, 8);
  const when = new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Dhaka",
  });

  return (
    <Shell email={email} here="/admin">
      <div className="cms-hello">
        <h1>
          <em>Welcome back,</em> Shimu!
        </h1>
        <p>Manage your portfolio content and keep it up to date.</p>
        {lastLogin && (
          <span className="cms-chip">
            <i />
            Last login: {when.format(new Date(lastLogin))}
          </span>
        )}
      </div>

      <ul className="cms-areas">
        {areas.map((a) => (
          <li key={a.name} className={`cms-card cms-k-${a.icon}`}>
            <div className="cms-card-head">
              <span className={`cms-badge cms-${a.icon}`}>
                <Icon name={a.icon} />
              </span>
              <h2>{a.name}</h2>
              {a.name in counts && (
                <span className="cms-count">{counts[a.name]}</span>
              )}
            </div>
            <div className="cms-card-body">
              <p>{a.what}</p>
              <img src={`/cms/${art[a.icon]}.png`} alt="" />
            </div>
            {a.href ? (
              <Link
                href={a.href}
                className="cms-button"
                aria-label={`Manage ${a.name}`}
              >
                Manage →
              </Link>
            ) : (
              <span className="cms-soon">Coming soon</span>
            )}
          </li>
        ))}
      </ul>

      <div className="cms-split">
        <section className="cms-card">
          <h2>
            <Icon name="bolt" />
            Recent activity
          </h2>
          {activity.length === 0 ? (
            <p>Nothing yet. Your changes will show here.</p>
          ) : (
            <ul className="cms-feed">
              {activity.map((a, i) => (
                <li key={a.text + a.at + i}>
                  <span className={`cms-mark cms-k-${a.icon}`}>
                    <Icon name={a.icon} />
                  </span>
                  <Link href={a.href}>{a.text}</Link>
                  <time dateTime={a.at}>{ago(a.at)}</time>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="cms-card">
          <h2>
            <Icon name="plus" />
            Quick actions
          </h2>
          <div className="cms-quick">
            {actions.map(([icon, label, href]) => (
              <Link key={href} href={href}>
                <Icon name={icon} />
                {label}
              </Link>
            ))}
            {/* a plain link: it downloads a file rather than opening a page */}
            <a href="/admin/backup" download>
              <Icon name="out" />
              Download a backup
            </a>
          </div>
        </section>
      </div>
    </Shell>
  );
}
