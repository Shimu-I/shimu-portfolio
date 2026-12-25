import Link from "next/link";
import type { Entry } from "@/lib/activity";
import { requireAdmin } from "@/lib/auth";
import { fail } from "@/lib/content-db";
import Feed from "../Feed";
import Shell from "../Shell";

const size = 50;
const zone = "Asia/Dhaka";
const day = new Intl.DateTimeFormat("en-GB", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: zone,
});
const clock = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: zone,
});

// a date typed in the form, or nothing
const date = (text?: string) =>
  text && /^\d{4}-\d\d-\d\d$/.test(text) && !isNaN(Date.parse(text))
    ? text
    : "";
// Dhaka has no summer time, so its midnight is always the same hour
const midnight = (day: string, after = 0) =>
  new Date(Date.parse(`${day}T00:00:00+06:00`) + after * 86_400_000);
// "2026-12-25", as Dhaka's calendar has it
const iso = new Intl.DateTimeFormat("en-CA", { timeZone: zone });

export default async function Activity({
  searchParams,
}: {
  searchParams: Promise<{
    page?: string;
    range?: string;
    from?: string;
    to?: string;
  }>;
}) {
  const { db, email } = await requireAdmin();
  const asked = await searchParams;
  const page = Math.max(1, Math.floor(Number(asked.page)) || 1);
  const range =
    asked.range === "30" || asked.range === "custom" ? asked.range : "7";
  const today = iso.format(new Date());
  // custom dates, either way round; the other ranges end today
  let from = date(asked.from) || today;
  let to = date(asked.to) || today;
  if (from > to) [from, to] = [to, from];
  const start =
    range === "custom" ? midnight(from) : midnight(today, 1 - Number(range));
  const end = midnight(range === "custom" ? to : today, 1);
  const link = (n: number) =>
    "/admin/activity?" +
    new URLSearchParams({
      range,
      ...(range === "custom" && { from, to }),
      page: String(n),
    });
  // one more than is shown says whether there are older ones
  const { data, error } = await db
    .from("activity")
    .select("*")
    .gte("at", start.toISOString())
    .lt("at", end.toISOString())
    .order("at", { ascending: false })
    .order("id", { ascending: false })
    .range((page - 1) * size, page * size);
  fail(error);
  const all = (data ?? []) as Entry[];
  const days = new Map<string, Entry[]>();
  for (const e of all.slice(0, size)) {
    const name = day.format(new Date(e.at));
    days.set(name, [...(days.get(name) ?? []), e]);
  }

  return (
    <Shell email={email} here="/admin/activity">
      <div className="cms-page">
        <h1>Activity</h1>
        <p>Everything you have done here, newest first.</p>
        <div className="cms-ranges" role="group" aria-label="Time range">
          {(
            [
              ["7", "Last 7 days"],
              ["30", "Last 30 days"],
              ["custom", "Custom"],
            ] as const
          ).map(([key, name]) => (
            <Link
              key={key}
              href={`/admin/activity?range=${key}`}
              className={"cms-button" + (key === range ? "" : " cms-quiet")}
              aria-current={key === range ? "page" : undefined}
            >
              {name}
            </Link>
          ))}
        </div>
        {range === "custom" && (
          <form className="cms-dates" action="/admin/activity">
            <input type="hidden" name="range" value="custom" />
            <label>
              From
              <input type="date" name="from" defaultValue={from} required />
            </label>
            <label>
              To
              <input type="date" name="to" defaultValue={to} required />
            </label>
            <button className="cms-button">Show</button>
          </form>
        )}
        {days.size === 0 && <p>Nothing in this time.</p>}
        {[...days].map(([name, entries]) => (
          <section key={name} className="cms-panel cms-day">
            <h2>{name}</h2>
            <Feed entries={entries} time={(at) => clock.format(new Date(at))} />
          </section>
        ))}
        <div className="cms-actions">
          {page > 1 && (
            <Link className="cms-button cms-quiet" href={link(page - 1)}>
              Newer
            </Link>
          )}
          {all.length > size && (
            <Link className="cms-button cms-quiet" href={link(page + 1)}>
              Older
            </Link>
          )}
        </div>
      </div>
    </Shell>
  );
}
