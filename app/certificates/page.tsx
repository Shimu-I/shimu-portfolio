import EntryList from "@/components/EntryList";
import type { Entry } from "@/lib/projects";
import { fetchRows } from "@/lib/supabase";

export const revalidate = 60;

export default async function Certificates() {
  return (
    <>
      <h1>Certificates</h1>
      <EntryList items={await fetchRows<Entry>("certificates")} />
    </>
  );
}
