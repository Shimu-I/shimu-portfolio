"use server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { cleanStyles, type Rule } from "@/lib/styles";
import { loadSetting } from "./settings";
import { keepStyles } from "./styles";

// What the preview should show: unpublished changes if there are any.
export async function loadStyles(): Promise<Rule[]> {
  const { db } = await requireAdmin();
  const { row, draft } = await loadSetting(db, "styles");
  return cleanStyles(draft ?? row?.value).value.rules;
}

// For screens that have no form of their own to publish with.
export async function publishStyles(rules: Rule[]) {
  const { db } = await requireAdmin();
  await keepStyles(db, { rules }, true);
  revalidatePath("/", "layout");
}
