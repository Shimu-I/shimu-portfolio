import "server-only";
import { revalidatePath } from "next/cache";
import type { requireAdmin } from "@/lib/auth";
import { fail } from "@/lib/content-db";
import { cleanStyles, defaultStyles } from "@/lib/styles";
import { settingRow } from "./settings";

type Db = Awaited<ReturnType<typeof requireAdmin>>["db"];

export async function keepStyles(db: Db, typed: unknown, publish: boolean) {
  const { value } = cleanStyles(typed);
  let row = await settingRow(db, "styles");
  if (!row) {
    const added = await db
      .from("settings")
      .insert({ key: "styles", value: defaultStyles })
      .select("id, value")
      .single();
    fail(added.error);
    row = added.data!;
  }
  const drafts = db.from("drafts");
  if (publish) {
    const updated = await db
      .from("settings")
      .update({ value, updated_at: new Date().toISOString() })
      .eq("id", row.id);
    fail(updated.error);
    const gone = await drafts
      .delete()
      .eq("table_name", "settings")
      .eq("row_id", row.id);
    fail(gone.error);
  } else {
    const kept = await drafts.upsert(
      {
        table_name: "settings",
        row_id: row.id,
        data: value,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "table_name,row_id" },
    );
    fail(kept.error);
  }
}

// An editor's form carries the text styles changed in its preview.
export async function saveStyles(db: Db, form: FormData) {
  const typed = form.get("styles");
  if (typeof typed !== "string") return;
  const publish = form.get("intent") === "publish";
  let rules: unknown;
  try {
    rules = JSON.parse(typed);
  } catch {
    return;
  }
  await keepStyles(db, rules, publish);
  if (publish) revalidatePath("/", "layout");
}
