// Read through a variable so the values are looked up when the server runs,
// not fixed when the site is built.
export function supabaseEnv() {
  const env = process.env;
  const url = env.NEXT_PUBLIC_SUPABASE_URL;
  const key = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return url && key ? { url, key } : null;
}

// The session cookie is out of reach of scripts in the browser.
export const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
} as const;
