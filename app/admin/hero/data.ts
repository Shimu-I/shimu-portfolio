import "server-only";
import type { requireAdmin } from "@/lib/auth";
import { fail } from "@/lib/content-db";

type Db = Awaited<ReturnType<typeof requireAdmin>>["db"];

export async function heroRow(db: Db) {
  const { data, error } = await db
    .from("settings")
    .select("id, value")
    .eq("key", "hero")
    .maybeSingle();
  fail(error);
  return data as { id: string; value: unknown } | null;
}

// The published hero, and the unpublished changes if there are any.
export async function loadHero(db: Db) {
  const row = await heroRow(db);
  if (!row) return { row, draft: undefined };
  const { data, error } = await db
    .from("drafts")
    .select("data")
    .eq("table_name", "settings")
    .eq("row_id", row.id)
    .maybeSingle();
  fail(error);
  return { row, draft: data?.data as unknown };
}
