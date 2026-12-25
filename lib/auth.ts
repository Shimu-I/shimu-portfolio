import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { cookieOptions, supabaseEnv } from "./supabase-env";

// A database client that acts as the person who is signed in.
// Null when the site has no Supabase settings.
export async function serverClient() {
  // Reading cookies first keeps every admin page from being pre-built.
  const store = await cookies();
  const env = supabaseEnv();
  if (!env) return null;
  return createServerClient(env.url, env.key, {
    cookieOptions,
    cookies: {
      getAll: () => store.getAll(),
      setAll(list) {
        try {
          list.forEach((c) => store.set(c.name, c.value, c.options));
        } catch {
          // Pages cannot set cookies. proxy.ts has already renewed the session.
        }
      },
    },
  });
}

// The signed-in admin, or null. Asks Supabase every time, so a deleted
// account or a removed admin loses access straight away.
export const getAdmin = cache(async () => {
  const db = await serverClient();
  if (!db) return null;
  const { data } = await db.auth.getUser();
  if (!data.user) return null;
  const { data: row, error } = await db
    .from("admins")
    .select("user_id")
    .eq("user_id", data.user.id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return row
    ? {
        db,
        email: data.user.email ?? "",
        lastLogin: data.user.last_sign_in_at,
      }
    : null;
});

// Call this first in every admin page and every admin action.
export async function requireAdmin() {
  return (await getAdmin()) ?? redirect("/admin/login");
}
