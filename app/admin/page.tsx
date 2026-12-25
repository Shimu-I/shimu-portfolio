/* eslint-disable @next/next/no-img-element -- small local artwork */
import Link from "next/link";
import type { Entry } from "@/lib/activity";
import { requireAdmin } from "@/lib/auth";
import { fail, listRows } from "@/lib/content-db";
import { areas } from "./areas";
import Feed from "./Feed";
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

const actions: [IconName, string, string][] = [
  ["plus", "Add new project", "/admin/projects/new"],
  ["plus", "Add certificate", "/admin/certificates/new"],
  ["eye", "Preview projects", "/admin/projects/preview"],
  ["eye", "Preview certificates", "/admin/certificates/preview"],
];

export default async function Dashboard() {
  const { db, email, lastLogin } = await requireAdmin();
  const [projects, certificates, activity] = await Promise.all([
    listRows(db, "projects"),
    listRows(db, "certificates"),
    db
      .from("activity")
      .select("*")
      .order("at", { ascending: false })
      .order("id", { ascending: false })
      .limit(8),
  ]);
  fail(activity.error);
  const counts: Record<string, number> = {
    Projects: projects.length,
    Certificates: certificates.length,
  };
  const when = new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Dhaka",
  });

  return (
    <Shell email={email} here="/admin">
      <div className="cms-hello">
        <h1>
          <em>Welcome Back,</em> Shimu!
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
            Recent Activity
          </h2>
          <Feed entries={(activity.data ?? []) as Entry[]} />
          <p>
            <Link href="/admin/activity">See all activity →</Link>
          </p>
        </section>
        <section className="cms-card">
          <h2>
            <Icon name="plus" />
            Quick Actions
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
