import type { SupabaseClient } from "@supabase/supabase-js";

export type Entry = {
  id: number;
  at: string;
  area: string;
  what: string;
  title: string;
  row_id: string | null;
};

// For what the database cannot see itself: signing in, backups, discarding.
// The record must never get in the way of the work, so a failure is ignored.
export async function note(
  db: Pick<SupabaseClient, "from">,
  area: string,
  what: string,
) {
  try {
    await db.from("activity").insert({ area, what });
  } catch {
    // the record is missed, the work goes on
  }
}

export function ago(at: string, now = Date.now()) {
  const seconds = (Date.parse(at) - now) / 1000;
  const units = [
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
  ] as const;
  const format = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  for (const [unit, size] of units)
    if (Math.abs(seconds) >= size)
      return format.format(Math.round(seconds / size), unit);
  return "just now";
}
