import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { cookieOptions, supabaseEnv } from "./lib/supabase-env";

// Renews the admin session and keeps /admin out of caches, frames and search.
// The real access check is requireAdmin() in lib/auth.ts.
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const env = supabaseEnv();
  if (env) {
    const db = createServerClient(env.url, env.key, {
      cookieOptions,
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(list) {
          list.forEach((c) => request.cookies.set(c.name, c.value));
          response = NextResponse.next({ request });
          list.forEach((c) => response.cookies.set(c.name, c.value, c.options));
        },
      },
    });
    await db.auth.getClaims();
  }
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  // Only the editor itself may frame these pages, for the live preview.
  response.headers.set("X-Frame-Options", "SAMEORIGIN");
  return response;
}

export const config = { matcher: ["/admin", "/admin/:path*"] };
