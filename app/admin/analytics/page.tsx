import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { fail } from "@/lib/content-db";
import Shell from "../Shell";

type Numbers = {
  visitors: number;
  views: number;
  projects: number;
  certificates: number;
  cv: number;
  series: { at: string; views: number; visitors: number }[];
  top: { what: string; name: string; n: number }[];
};

const ranges = [
  { key: "day", name: "Today", days: 1 },
  { key: "week", name: "7 days", days: 7 },
  { key: "month", name: "30 days", days: 30 },
];

const lists = [
  ["pages", "Pages viewed"],
  ["projects", "Project clicks"],
  ["certificates", "Certificate clicks"],
  ["clicks", "Other buttons and links"],
  ["ends", "Pages read to the end"],
  ["referrers", "Came from"],
  ["countries", "Countries"],
  ["devices", "Devices"],
];

const depths = [
  ["25", "A quarter"],
  ["50", "Half"],
  ["75", "Three quarters"],
  ["100", "To the end"],
];

const regions = new Intl.DisplayNames(["en"], { type: "region" });
const country = (code: string) =>
  /^[A-Z]{2}$/.test(code) ? (regions.of(code) ?? code) : "Unknown";

// "2026-12-25T14:00" is already Dhaka's time, so it is written as it stands.
const label = (at: string, hourly: boolean) =>
  new Intl.DateTimeFormat("en-GB", {
    ...(hourly
      ? { hour: "2-digit", minute: "2-digit" }
      : { day: "numeric", month: "short" }),
    timeZone: "UTC",
  }).format(new Date(at + "Z"));

export default async function Analytics({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>;
}) {
  const { db, email } = await requireAdmin();
  const { range } = await searchParams;
  const now = ranges.find((r) => r.key === range) ?? ranges[1];
  const { data, error } = await db.rpc("analytics", { p_days: now.days });
  fail(error);
  const n = data as Numbers;
  const hourly = now.days === 1;
  const most = Math.max(1, ...n.series.map((s) => s.views));
  const tiles = [
    ["Visitors", n.visitors],
    ["Page views", n.views],
    ["Project clicks", n.projects],
    ["Certificate clicks", n.certificates],
    ["CV clicks", n.cv],
  ] as const;

  return (
    <Shell email={email} here="/admin/analytics">
      <div className="cms-page cms-analytics">
        <h1>Analytics</h1>
        <p>
          Your own visits are not counted. No names or computer addresses are
          kept.
        </p>
        <div className="cms-ranges" role="group" aria-label="Time range">
          {ranges.map((r) => (
            <Link
              key={r.key}
              href={`/admin/analytics?range=${r.key}`}
              className={"cms-button" + (r === now ? "" : " cms-quiet")}
              aria-current={r === now ? "page" : undefined}
            >
              {r.name}
            </Link>
          ))}
        </div>
        {n.views === 0 && (
          <p className="cms-note">
            No visits counted yet. To try it, open your site in a private window
            where you are not signed in.
          </p>
        )}
        <dl className="cms-tiles">
          {tiles.map(([name, value]) => (
            <div key={name} className="cms-panel">
              <dt>{name}</dt>
              <dd>{value.toLocaleString("en-GB")}</dd>
            </div>
          ))}
        </dl>
        <div className="cms-mid">
          <section className="cms-panel">
            <h2>Page views {hourly ? "by hour" : "by day"}</h2>
            <div className="cms-chart">
              <small>{n.views ? most : "No views yet"}</small>
              <ol>
                {n.series.map((s) => (
                  <li
                    key={s.at}
                    tabIndex={0}
                    data-tip={`${label(s.at, hourly)}: ${s.views} views, ${s.visitors} visitors`}
                    aria-label={`${label(s.at, hourly)}: ${s.views} views, ${s.visitors} visitors`}
                  >
                    <i style={{ height: `${(s.views / most) * 100}%` }} />
                  </li>
                ))}
              </ol>
            </div>
            <div className="cms-axis">
              <span>{n.series[0] && label(n.series[0].at, hourly)}</span>
              <span>{hourly ? "now" : "today"}</span>
            </div>
            <details>
              <summary>Show as a table</summary>
              <table>
                <thead>
                  <tr>
                    <th>{hourly ? "Hour" : "Day"}</th>
                    <th>Views</th>
                    <th>Visitors</th>
                  </tr>
                </thead>
                <tbody>
                  {n.series.map((s) => (
                    <tr key={s.at}>
                      <td>{label(s.at, hourly)}</td>
                      <td>{s.views}</td>
                      <td>{s.visitors}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </details>
          </section>
          <section className="cms-panel" aria-label="How far people scroll">
            <h2>How far people scroll</h2>
            <dl className="cms-tiles">
              {depths.map(([at, name]) => {
                const count =
                  n.top.find((t) => t.what === "scroll" && t.name === at)?.n ??
                  0;
                return (
                  <div key={at}>
                    <dt>{name}</dt>
                    <dd>{count}</dd>
                  </div>
                );
              })}
            </dl>
          </section>
        </div>
        <div className="cms-tops">
          {lists.map(([what, title]) => {
            const rows = n.top.filter((t) => t.what === what);
            return (
              <section key={what} className="cms-panel" aria-label={title}>
                <h2>{title}</h2>
                {rows.length === 0 ? (
                  <p>Nothing yet.</p>
                ) : (
                  <ol>
                    {rows.map((r) => (
                      <li key={r.name}>
                        <span>
                          {what === "countries" ? country(r.name) : r.name}
                        </span>
                        <b>{r.n}</b>
                      </li>
                    ))}
                  </ol>
                )}
              </section>
            );
          })}
        </div>
        <p>
          A visitor is counted once a day, so someone who returns on another day
          counts again.
        </p>
      </div>
    </Shell>
  );
}
