import "server-only";
import { notFound } from "next/navigation";
import { requireAdmin } from "./auth";
import { isCollection, type CollectionKey, type Row } from "./collections";

// The signed-in admin's view of one collection. Every page and action starts here.
export async function open(key: string, id?: string) {
  const admin = await requireAdmin();
  if (!isCollection(key)) notFound();
  if (id !== undefined && !/^[0-9a-f-]{36}$/i.test(id)) notFound();
  return { ...admin, key: key as CollectionKey };
}

type Db = Awaited<ReturnType<typeof open>>["db"];

export function fail(error: { message: string } | null) {
  if (error) throw new Error(error.message);
}

export async function listRows(db: Db, key: CollectionKey, deleted = false) {
  const query = db.from(key).select("*");
  const { data, error } = await (
    deleted ? query.not("deleted_at", "is", null) : query.is("deleted_at", null)
  )
    .order("position", { ascending: true })
    .order("created_at", { ascending: false });
  fail(error);
  return (data ?? []) as Row[];
}

// Changes waiting to be published: field values, and these three.
export type Draft = Record<string, unknown> & {
  position?: number;
  published?: boolean;
  deleted?: boolean;
};

// Unpublished changes, by row id.
export async function listDrafts(db: Db, key: CollectionKey) {
  const { data, error } = await db
    .from("drafts")
    .select("row_id, data")
    .eq("table_name", key);
  fail(error);
  return new Map(
    (data ?? []).map((d) => [d.row_id as string, d.data as Draft]),
  );
}

// The entries as they will be after publishing, in their new order.
export function withDrafts(rows: Row[], drafts: Map<string, Draft>) {
  return rows
    .map((r): Row & Draft => ({ ...r, ...drafts.get(r.id) }))
    .sort((a, b) => Number(a.position) - Number(b.position));
}
