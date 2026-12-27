"use server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { cleanStyles, type Styles } from "@/lib/styles";
import { loadSetting } from "./settings";
import { keepStyles } from "./styles";

// What the preview should show: unpublished changes if there are any.
export async function loadStyles(): Promise<Styles> {
  const { db } = await requireAdmin();
  const { row, draft } = await loadSetting(db, "styles");
  return cleanStyles(draft ?? row?.value).value;
}

// For screens that have no form of their own to publish with.
export async function publishStyles(styles: Styles) {
  const { db } = await requireAdmin();
  await keepStyles(db, styles, true);
  revalidatePath("/", "layout");
}
