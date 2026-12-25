"use server";
import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { note } from "@/lib/activity";
import { requireAdmin } from "@/lib/auth";
import { fileType, MAX_FILE } from "@/lib/collections";
import { fail } from "@/lib/content-db";
import { saveStyles } from "./styles";
import { isSetting, settingRow, settings, type SettingKey } from "./settings";

export type SettingState = { error: string };

// Every action arrives from the browser, so each checks who is asking.
async function open(key: string) {
  const { db } = await requireAdmin();
  if (!isSetting(key)) notFound();
  return { db, key, setting: settings[key] };
}
type Db = Awaited<ReturnType<typeof open>>["db"];

// Stores a picture or a PDF, and says where it can be seen.
async function store(db: Db, folder: string, file: File, pdf = false) {
  if (file.size > MAX_FILE) return { error: "The file is over 4 MB." };
  const bytes = new Uint8Array(await file.arrayBuffer());
  const found = fileType(bytes);
  if (pdf && found?.ext !== "pdf") return { error: "Choose a PDF file." };
  if (!pdf && !found?.type.startsWith("image/"))
    return { error: "Choose a PNG, JPG, WebP or GIF picture." };
  const name = `${folder}/${crypto.randomUUID()}.${found!.ext}`;
  const bucket = db.storage.from("media");
  const sent = await bucket.upload(name, bytes, { contentType: found!.type });
  if (sent.error) return { error: "The upload failed." };
  return { url: bucket.getPublicUrl(name).data.publicUrl };
}

export async function upload(
  key: string,
  form: FormData,
): Promise<{ url?: string; error?: string }> {
  const { db } = await open(key);
  const file = form.get("file");
  if (!(file instanceof File) || !file.size) return { error: "No file." };
  return store(db, key, file);
}

export async function saveSetting(
  key: string,
  _: SettingState,
  form: FormData,
): Promise<SettingState> {
  const { db, setting } = await open(key);
  let typed: Record<string, unknown>;
  try {
    typed = JSON.parse(String(form.get("value")));
  } catch {
    return { error: "The form could not be read. Reload and try again." };
  }

  const file = setting.file && form.get(`${setting.file}__file`);
  if (file instanceof File && file.size > 0) {
    const stored = await store(db, key, file, "pdf" in setting);
    if (!stored.url) return { error: stored.error! };
    typed[setting.file!] = stored.url;
  }

  const { value, error } = setting.clean(typed);
  if (error) return { error };

  let row = await settingRow(db, key as SettingKey);
  if (!row) {
    // Drafts and history hang off this row, so start it with what is live now.
    const added = await db
      .from("settings")
      .insert({ key, value: setting.fallback })
      .select("id, value")
      .single();
    fail(added.error);
    row = added.data!;
  }

  const intent = String(form.get("intent"));
  await saveStyles(db, form);
  if (intent === "publish") {
    const updated = await db
      .from("settings")
      .update({ value, updated_at: new Date().toISOString() })
      .eq("id", row.id);
    fail(updated.error);
    await dropDraft(db, row.id);
    revalidatePath(
      setting.page,
      "everywhere" in setting ? "layout" : undefined,
    );
  } else {
    await writeDraft(db, row.id, value);
  }
  revalidatePath(`/admin/${key}`);
  redirect(
    intent === "preview"
      ? `/admin/${key}/preview`
      : `/admin/${key}?saved=${intent === "publish" ? "published" : "draft"}`,
  );
}

async function writeDraft(db: Db, id: string, data: unknown) {
  const { error } = await db.from("drafts").upsert(
    {
      table_name: "settings",
      row_id: id,
      data,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "table_name,row_id" },
  );
  fail(error);
}

async function dropDraft(db: Db, id: string) {
  const { error } = await db
    .from("drafts")
    .delete()
    .eq("table_name", "settings")
    .eq("row_id", id);
  fail(error);
}

export async function discardSetting(key: string) {
  const { db } = await open(key);
  const row = await settingRow(db, key as SettingKey);
  if (row) {
    await dropDraft(db, row.id);
    await note(db, key, "Discarded changes to");
    revalidatePath(`/admin/${key}`);
  }
  redirect(`/admin/${key}`);
}

// Brings an earlier version back as a draft, to be checked and published.
export async function useSettingVersion(key: string, version: number) {
  const { db, setting } = await open(key);
  const row = await settingRow(db, key as SettingKey);
  if (!row) return;
  const { data, error } = await db
    .from("revisions")
    .select("snapshot")
    .eq("id", Number(version))
    .eq("table_name", "settings")
    .eq("row_id", row.id)
    .single();
  fail(error);
  await writeDraft(db, row.id, setting.clean(data!.snapshot.value).value);
  revalidatePath(`/admin/${key}`);
  redirect(`/admin/${key}?saved=restored`);
}
