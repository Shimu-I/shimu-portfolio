import { createClient } from "@supabase/supabase-js";

export async function fetchRows<T>(
  table: "projects" | "certificates",
): Promise<T[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return [];
  const { data, error } = await createClient(url, key)
    .from(table)
    .select("*")
    .order("position", { ascending: true })
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data as T[];
}

export async function fetchSetting(name: string): Promise<unknown> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  const { data, error } = await createClient(url, key)
    .from("settings")
    .select("value")
    .eq("key", name)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data?.value ?? null;
}
