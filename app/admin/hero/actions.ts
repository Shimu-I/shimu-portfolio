"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { fileType, MAX_FILE } from "@/lib/collections";
import { fail } from "@/lib/content-db";
import { cleanHero, defaultHero } from "@/lib/hero";
import { heroRow } from "./data";

export type HeroState = { error: string };

export async function saveHero(
  _: HeroState,
  form: FormData,
): Promise<HeroState> {
  const { db } = await requireAdmin();
  let typed: Record<string, unknown>;
  try {
    typed = JSON.parse(String(form.get("value")));
  } catch {
    return { error: "The form could not be read. Reload and try again." };
  }

  const file = form.get("background__file");
  if (file instanceof File && file.size > 0) {
    if (file.size > MAX_FILE) return { error: "The picture is over 4 MB." };
    const bytes = new Uint8Array(await file.arrayBuffer());
    const found = fileType(bytes);
    if (!found?.type.startsWith("image/"))
      return { error: "Choose a PNG, JPG, WebP or GIF picture." };
    const name = `hero/${crypto.randomUUID()}.${found.ext}`;
    const bucket = db.storage.from("media");
    const sent = await bucket.upload(name, bytes, { contentType: found.type });
    if (sent.error) return { error: "The upload failed." };
    typed.background = bucket.getPublicUrl(name).data.publicUrl;
  }

  const { hero, error } = cleanHero(typed);
  if (error) return { error };

  let row = await heroRow(db);
  if (!row) {
    // Drafts and history hang off this row, so start it with what is live now.
    const added = await db
      .from("settings")
      .insert({ key: "hero", value: defaultHero })
      .select("id, value")
      .single();
    fail(added.error);
    row = added.data!;
  }

  const intent = String(form.get("intent"));
  if (intent === "publish") {
    const updated = await db
      .from("settings")
      .update({ value: hero, updated_at: new Date().toISOString() })
      .eq("id", row.id);
    fail(updated.error);
    const dropped = await db
      .from("drafts")
      .delete()
      .eq("table_name", "settings")
      .eq("row_id", row.id);
    fail(dropped.error);
    revalidatePath("/");
  } else {
    const saved = await db.from("drafts").upsert(
      {
        table_name: "settings",
        row_id: row.id,
        data: hero,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "table_name,row_id" },
    );
    fail(saved.error);
  }
  revalidatePath("/admin/hero");
  redirect(
    intent === "preview"
      ? "/admin/hero/preview"
      : `/admin/hero?saved=${intent === "publish" ? "published" : "draft"}`,
  );
}

export async function discardHero() {
  const { db } = await requireAdmin();
  const row = await heroRow(db);
  if (row) {
    const { error } = await db
      .from("drafts")
      .delete()
      .eq("table_name", "settings")
      .eq("row_id", row.id);
    fail(error);
  }
  redirect("/admin/hero");
}

// Brings an earlier version back as a draft, to be checked and published.
export async function useHeroVersion(version: number) {
  const { db } = await requireAdmin();
  const row = await heroRow(db);
  if (!row) return;
  const { data, error } = await db
    .from("revisions")
    .select("snapshot")
    .eq("id", Number(version))
    .eq("table_name", "settings")
    .eq("row_id", row.id)
    .single();
  fail(error);
  const saved = await db.from("drafts").upsert(
    {
      table_name: "settings",
      row_id: row.id,
      data: cleanHero(data!.snapshot.value).hero,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "table_name,row_id" },
  );
  fail(saved.error);
  redirect("/admin/hero?saved=restored");
}
