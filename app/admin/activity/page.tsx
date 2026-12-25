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

export default async function Activity({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { db, email } = await requireAdmin();
  const page = Math.max(1, Math.floor(Number((await searchParams).page)) || 1);
  // one more than is shown says whether there are older ones
  const { data, error } = await db
    .from("activity")
    .select("*")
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
        {days.size === 0 && <Feed entries={[]} />}
        {[...days].map(([name, entries]) => (
          <section key={name} className="cms-panel cms-day">
            <h2>{name}</h2>
            <Feed entries={entries} time={(at) => clock.format(new Date(at))} />
          </section>
        ))}
        <div className="cms-actions">
          {page > 1 && (
            <Link
              className="cms-button cms-quiet"
              href={`/admin/activity?page=${page - 1}`}
            >
              Newer
            </Link>
          )}
          {all.length > size && (
            <Link
              className="cms-button cms-quiet"
              href={`/admin/activity?page=${page + 1}`}
            >
              Older
            </Link>
          )}
        </div>
      </div>
    </Shell>
  );
}
