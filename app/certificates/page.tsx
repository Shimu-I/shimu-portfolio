import Page from "@/components/Page";
import EntryList from "@/components/EntryList";
import type { Entry } from "@/lib/projects";
import { fetchRows } from "@/lib/supabase";

export const revalidate = 60;

export default async function Certificates() {
  return (
    <Page>
      <h1>Certificates</h1>
      <EntryList items={await fetchRows<Entry>("certificates")} />
    </Page>
  );
}
