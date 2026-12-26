"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  check,
  collections,
  fileType,
  MAX_FILE,
  toValues,
  type Field,
  type Values,
} from "@/lib/collections";
import { readList } from "@/lib/project-lists";
import {
  fail,
  listDrafts,
  listRows,
  open,
  withDrafts,
  type Draft,
} from "@/lib/content-db";

import { note } from "@/lib/activity";
import { saveStyles } from "../styles";

export type FormState = { error: string; values: Values; tries: number };

type Admin = Awaited<ReturnType<typeof open>>;

// Shows a change on the public page at once.
function refresh({ key }: Admin) {
  revalidatePath(collections[key].path);
  revalidatePath(`/admin/${key}`);
}

async function dropDraft({ db, key }: Admin, id: string) {
  const { error } = await db
    .from("drafts")
    .delete()
    .eq("table_name", key)
    .eq("row_id", id);
  fail(error);
}

// What visitors see now, and what is waiting to be published.
async function current({ db, key }: Admin, id: string) {
  const { data, error } = await db
    .from(key)
    .select("published, position")
    .eq("id", id)
    .single();
  fail(error);
  const draft = (await listDrafts(db, key)).get(id) ?? {};
  return { live: data!, draft };
}

async function writeDraft(admin: Admin, id: string, data: Draft) {
  if (Object.keys(data).length === 0) return dropDraft(admin, id);
  const { error } = await admin.db.from("drafts").upsert(
    {
      table_name: admin.key,
      row_id: id,
      data,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "table_name,row_id" },
  );
  fail(error);
}

// Changes to a visible entry wait for Publish. A hidden one is changed at once.
async function keepDraft(admin: Admin, id: string, row: object) {
  const { live, draft } = await current(admin, id);
  if (live.published) return writeDraft(admin, id, { ...draft, ...row });
  fail((await admin.db.from(admin.key).update(row).eq("id", id)).error);
}

export async function save(
  key: string,
  id: string | null,
  before: FormState,
  form: FormData,
): Promise<FormState> {
  const admin = await open(key, id ?? undefined);
  const { db } = admin;
  const fields = collections[admin.key].fields;
  const values: Values = Object.fromEntries(
    (fields as Field[]).map((f) => [
      f.name,
      f.kind === "list"
        ? readList(form, f.name)
        : form.getAll(f.name).join(","),
    ]),
  );
  const back = (error: string) => ({
    error,
    values,
    tries: before.tries + 1,
  });

  for (const field of fields) {
    const file = form.get(`${field.name}__file`);
    if (!(file instanceof File) || file.size === 0) continue;
    if (file.size > MAX_FILE)
      return back(`${field.label}: the file is over 4 MB.`);
    const bytes = new Uint8Array(await file.arrayBuffer());
    const found = fileType(bytes);
    const wanted = field.kind === "document" ? "application/pdf" : "image/";
    if (!found || !found.type.startsWith(wanted))
      return back(
        field.kind === "document"
          ? `${field.label}: choose a PDF file.`
          : `${field.label}: choose a PNG, JPG, WebP or GIF picture.`,
      );
    const name = `${admin.key}/${crypto.randomUUID()}.${found.ext}`;
    const bucket = db.storage.from("media");
    const sent = await bucket.upload(name, bytes, { contentType: found.type });
    if (sent.error) return back(`${field.label}: the upload failed.`);
    values[field.name] = bucket.getPublicUrl(name).data.publicUrl;
  }

  const { row, error } = check(admin.key, values);
  if (!row) return back(error!);
  const intent = String(form.get("intent"));
  const publish = intent === "publish";
  let saved = id;

  if (!saved) {
    // New entries go to the top of the list.
    const first = (await listRows(db, admin.key))[0];
    const added = await db
      .from(admin.key)
      .insert({
        ...row,
        published: publish,
        position: first ? Number(first.position) - 1 : 0,
      })
      .select("id")
      .single();
    fail(added.error);
    saved = added.data!.id as string;
  } else if (publish) {
    const { live, draft } = await current(admin, saved);
    const updated = await db
      .from(admin.key)
      .update({
        ...row,
        published: true,
        position: draft.position ?? live.position,
      })
      .eq("id", saved);
    fail(updated.error);
    await dropDraft(admin, saved);
  } else {
    await keepDraft(admin, saved, row);
  }

  await saveStyles(db, form);
  refresh(admin);
  redirect(
    intent === "preview"
      ? `/admin/${admin.key}/preview?id=${saved}`
      : `/admin/${admin.key}/${saved}?saved=${publish ? "published" : "draft"}`,
  );
}

export async function setVisible(key: string, id: string, visible: boolean) {
  const admin = await open(key, id);
  const { live, draft } = await current(admin, id);
  const next: Draft = { ...draft, published: visible === true };
  if (next.published === live.published) delete next.published;
  await writeDraft(admin, id, next);
  refresh(admin);
}

export async function remove(key: string, id: string) {
  const admin = await open(key, id);
  const { live, draft } = await current(admin, id);
  if (live.published) {
    await writeDraft(admin, id, { ...draft, deleted: true });
  } else {
    await bin(admin, id);
    await dropDraft(admin, id);
  }
  refresh(admin);
}

async function bin({ db, key }: Admin, id: string) {
  const { error } = await db
    .from(key)
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", id);
  fail(error);
}

// Takes back a delete that has not been published.
export async function keep(key: string, id: string) {
  const admin = await open(key, id);
  const { draft } = await current(admin, id);
  delete draft.deleted;
  await writeDraft(admin, id, draft);
  refresh(admin);
}

// Comes back hidden, so nothing appears on the site until it is published.
export async function restore(key: string, id: string) {
  const admin = await open(key, id);
  const { error } = await admin.db
    .from(admin.key)
    .update({ deleted_at: null, published: false })
    .eq("id", id);
  fail(error);
  refresh(admin);
}

export async function publishAll(key: string) {
  const admin = await open(key);
  const { db } = admin;
  const drafts = await listDrafts(db, admin.key);
  for (const row of await listRows(db, admin.key)) {
    const draft = drafts.get(row.id);
    if (!draft) continue;
    const { deleted, ...changes } = draft;
    if (deleted) await bin(admin, row.id);
    else
      fail((await db.from(admin.key).update(changes).eq("id", row.id)).error);
    await dropDraft(admin, row.id);
  }
  refresh(admin);
  redirect(`/admin/${admin.key}?saved=published`);
}

export async function discardAll(key: string) {
  const admin = await open(key);
  const { error } = await admin.db
    .from("drafts")
    .delete()
    .eq("table_name", admin.key);
  fail(error);
  await note(admin.db, admin.key, "Discarded changes to");
  refresh(admin);
}

export async function destroy(key: string, id: string) {
  const admin = await open(key, id);
  // Only something already in the bin can be removed for good.
  const { error } = await admin.db
    .from(admin.key)
    .delete()
    .eq("id", id)
    .not("deleted_at", "is", null);
  fail(error);
  refresh(admin);
}

export async function move(key: string, id: string, step: number) {
  const admin = await open(key, id);
  const list = await ordered(admin);
  const from = list.indexOf(id);
  const to = from + (step < 0 ? -1 : 1);
  if (from < 0 || to < 0 || to >= list.length) return;
  [list[from], list[to]] = [list[to], list[from]];
  await arrange(admin, list);
}

// An entry dragged to where another one is.
export async function place(key: string, id: string, onto: string) {
  const admin = await open(key, id);
  const list = await ordered(admin);
  const from = list.indexOf(id);
  const to = list.indexOf(onto);
  if (from < 0 || to < 0 || from === to) return;
  list.splice(to, 0, ...list.splice(from, 1));
  await arrange(admin, list);
}

// The ids in the order the next Publish would show them.
async function ordered({ db, key }: Admin) {
  const rows = await listRows(db, key);
  return withDrafts(rows, await listDrafts(db, key)).map((r) => r.id);
}

async function arrange(admin: Admin, ids: string[]) {
  const { db } = admin;
  const live = await listRows(db, admin.key);
  const drafts = await listDrafts(db, admin.key);
  for (const [position, rowId] of ids.entries()) {
    const row = live.find((r) => r.id === rowId)!;
    const draft: Draft = { ...drafts.get(rowId) };
    if ((draft.position ?? row.position) === position) continue;
    if (!row.published) {
      delete draft.position;
      const done = await db
        .from(admin.key)
        .update({ position })
        .eq("id", rowId);
      fail(done.error);
    } else if (row.position === position) delete draft.position;
    else draft.position = position;
    await writeDraft(admin, rowId, draft);
  }
  refresh(admin);
}

export async function discard(key: string, id: string) {
  const admin = await open(key, id);
  await dropDraft(admin, id);
  await note(admin.db, admin.key, "Discarded changes to");
  // Clears the pages the browser has kept. The public page has not changed, and
  // expiring it here sets off a rebuild that can overlap the next Publish.
  revalidatePath(`/admin/${admin.key}`);
  redirect(`/admin/${admin.key}/${id}`);
}

// Brings an earlier version back into the form, to be checked and published.
export async function useVersion(key: string, id: string, version: number) {
  const admin = await open(key, id);
  const { data, error } = await admin.db
    .from("revisions")
    .select("snapshot")
    .eq("id", Number(version))
    .eq("table_name", admin.key)
    .eq("row_id", id)
    .single();
  fail(error);
  const { row } = check(admin.key, toValues(admin.key, data!.snapshot));
  if (row) await keepDraft(admin, id, row);
  refresh(admin);
  redirect(`/admin/${admin.key}/${id}?saved=restored`);
}
