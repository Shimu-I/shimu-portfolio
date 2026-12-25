import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { supabaseEnv } from "@/lib/supabase-env";

const robots = /bot|crawl|spider|headless|preview|lighthouse|monitor/i;

// One visit or click. Keeps the other site's name, the country Vercel saw and
// the kind of device; never the address of the visitor's computer.
export async function POST(request: Request) {
  const done = new Response(null, { status: 204 });
  const env = supabaseEnv();
  const agent = request.headers.get("user-agent") ?? "";
  // the owner's own visits are not counted
  const signedIn = (await cookies())
    .getAll()
    .some((c) => /^sb-.+-auth-token/.test(c.name));
  if (!env || signedIn || robots.test(agent)) return done;
  try {
    const sent = JSON.parse((await request.text()).slice(0, 2000));
    let referrer = "";
    if (sent.referrer) {
      const host = new URL(sent.referrer).hostname.replace(/^www\./, "");
      const own = (request.headers.get("host") ?? "").split(":")[0];
      if (host !== own.replace(/^www\./, "")) referrer = host;
    }
    const device = /ipad|tablet|android(?!.*mobile)/i.test(agent)
      ? "Tablet"
      : /mobi|iphone|android/i.test(agent)
        ? "Phone"
        : "Computer";
    await createClient(env.url, env.key, {
      auth: { persistSession: false },
    }).rpc("record_event", {
      p_kind: String(sent.kind),
      p_path: String(sent.path ?? ""),
      p_label: String(sent.label ?? ""),
      p_referrer: referrer,
      p_country: request.headers.get("x-vercel-ip-country") ?? "",
      p_device: device,
      p_visitor: String(sent.visitor ?? ""),
    });
  } catch {
    // counting must never get in a visitor's way
  }
  return done;
}
