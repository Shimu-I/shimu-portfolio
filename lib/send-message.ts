"use server";
import { createClient } from "@supabase/supabase-js";

// Puts a visitor's message in the admin's inbox. False if that did not work.
// Open to everyone: the database checks the words and limits how many.
export async function sendMessage(
  name: string,
  email: string,
  topic: string,
  body: string,
) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return false;
  try {
    const { data, error } = await createClient(url, key, {
      auth: { persistSession: false },
    }).rpc("send_message", {
      p_name: String(name),
      p_email: String(email),
      p_topic: String(topic),
      p_body: String(body),
    });
    return !error && data === "ok";
  } catch {
    return false;
  }
}
