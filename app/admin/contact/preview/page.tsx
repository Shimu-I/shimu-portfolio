import Footer from "@/components/Footer";
import Nav from "@/components/Nav";
import { requireAdmin } from "@/lib/auth";
import { cleanContact } from "@/lib/site";
import { head } from "@/lib/site";
import { getPages } from "@/lib/site-server";
import PreviewBar from "../../PreviewBar";
import { loadSetting } from "../../settings";
import LiveContact from "./LiveContact";

export default async function Preview({
  searchParams,
}: {
  searchParams: Promise<{ embed?: string }>;
}) {
  const { db } = await requireAdmin();
  const { row, draft } = await loadSetting(db, "contact");
  const pages = await getPages();
  return (
    <>
      {!(await searchParams).embed && <PreviewBar back="/admin/contact" />}
      <div className="cms-still">
        <Nav />
      </div>
      <LiveContact
        contact={cleanContact(draft ?? row?.value).value}
        head={head(pages, "contact")}
      />
      <div className="cms-still">
        <Footer page="/contact" />
      </div>
    </>
  );
}
