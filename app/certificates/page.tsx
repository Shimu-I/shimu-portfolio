import Page from "@/components/Page";
import EntryList from "@/components/EntryList";
import type { Entry } from "@/lib/projects";
import { fetchRows } from "@/lib/supabase";

export const metadata = { title: "Certificates | Jasmin Sultana Shimu" };
export const revalidate = 60;

export default async function Certificates() {
  return (
    <Page
      id="certificates"
      tag="Certificates"
      title={
        <>
          My <em>certificates</em>
        </>
      }
      intro="Courses and training I have completed."
    >
      <div className="ct-body">
        <section className="ct-spot ct-panel">
          <EntryList items={await fetchRows<Entry>("certificates")} />
        </section>
      </div>
    </Page>
  );
}
