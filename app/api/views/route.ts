import { createClient } from "@supabase/supabase-js";
import { supabaseEnv } from "@/lib/supabase-env";

// The view count for the README's badge, in the form shields.io reads:
// https://shields.io/badges/endpoint-badge
export async function GET() {
  const env = supabaseEnv();
  let total: number | null = null;
  if (env)
    try {
      const { data, error } = await createClient(env.url, env.key, {
        auth: { persistSession: false },
      }).rpc("view_total");
      if (!error && data !== null) total = Number(data);
    } catch {
      // the badge says so instead
    }
  return Response.json(
    {
      schemaVersion: 1,
      label: "portfolio views",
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
