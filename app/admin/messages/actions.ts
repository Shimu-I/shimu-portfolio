"use server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { fail } from "@/lib/content-db";

export async function markMessage(id: string, read: boolean) {
  const { db } = await requireAdmin();
  const { error } = await db
    .from("messages")
    .update({ read: read === true })
    .eq("id", id);
  fail(error);
  revalidatePath("/admin/messages");
}

export async function deleteMessage(id: string) {
  const { db } = await requireAdmin();
  const { error } = await db.from("messages").delete().eq("id", id);
  fail(error);
  revalidatePath("/admin/messages");
}
