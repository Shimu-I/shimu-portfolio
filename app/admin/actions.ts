"use server";
import { redirect } from "next/navigation";
import { note } from "@/lib/activity";
import { serverClient } from "@/lib/auth";

export type LoginState = { error: string; email: string };

export async function signIn(
  _: LoginState,
  form: FormData,
): Promise<LoginState> {
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  const fail = (error: string) => ({ error, email });
  if (!email || !password) return fail("Enter your email and password.");

  const db = await serverClient();
  if (!db) return fail("The site is not connected to Supabase yet.");
  const { data, error } = await db.auth.signInWithPassword({ email, password });
  if (error) {
    if (error.status === 429)
      return fail("Too many tries. Wait a few minutes and try again.");
    if (error.code === "invalid_credentials")
      return fail("That email or password is not right.");
    return fail("Sign-in is not working right now. Try again in a minute.");
  }

  const { data: row } = await db
    .from("admins")
    .select("user_id")
    .eq("user_id", data.user.id)
    .maybeSingle();
  if (!row) {
    await db.auth.signOut({ scope: "local" });
    return fail("This account cannot open the admin area.");
  }
  await note(db, "account", "Signed in");
  redirect("/admin");
}

export async function signOut() {
  const db = await serverClient();
  if (db) {
    await note(db, "account", "Signed out");
    await db.auth.signOut({ scope: "local" });
  }
  redirect("/admin/login");
}
