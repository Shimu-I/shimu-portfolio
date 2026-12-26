import { createClient } from "@supabase/supabase-js";
import { supabaseEnv } from "./supabase-env";

// A count for one of the README's badges, in the form shields.io reads:
// https://shields.io/badges/endpoint-badge
export async function badge(label: string, count: string) {
  const env = supabaseEnv();
  let total: number | null = null;
  if (env)
    try {
      const { data, error } = await createClient(env.url, env.key, {
        auth: { persistSession: false },
      }).rpc(count);
      if (!error && data !== null) total = Number(data);
    } catch {
      // the badge says so instead
    }
  return Response.json(
    {
      schemaVersion: 1,
      label,
      message: total === null ? "unavailable" : total.toLocaleString("en"),
      color: total === null ? "lightgrey" : "2563eb",
      cacheSeconds: 300,
    },
    {
      headers: {
        "Cache-Control": total === null ? "no-store" : "public, s-maxage=300",
      },
    },
  );
}
