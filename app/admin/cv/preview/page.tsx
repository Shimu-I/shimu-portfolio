import Link from "next/link";
import Footer from "@/components/Footer";
import Nav from "@/components/Nav";
import { requireAdmin } from "@/lib/auth";
import { cleanCv } from "@/lib/cv";
import { loadSetting } from "../../settings";
import { head } from "@/lib/site";
import { getPages } from "@/lib/site-server";
import LiveCv from "./LiveCv";

export default async function Preview({
  searchParams,
}: {
  searchParams: Promise<{ embed?: string }>;
}) {
  const { db } = await requireAdmin();
  const { row, draft } = await loadSetting(db, "cv");
  const pages = await getPages();
  return (
    <>
      {!(await searchParams).embed && (
        <div className="cms-preview">
          <span>Preview. Visitors cannot see this.</span>
          <Link href="/admin/cv" className="cms-button">
            Back to editing
          </Link>
        </div>
      )}
      <div className="cms-still">
        <Nav />
      </div>
      <LiveCv
        head={head(pages, "cv")}
        file={cleanCv(draft ?? row?.value).value.file}
      />
      <div className="cms-still">
        <Footer page="/cv" />
      </div>
    </>
  );
}
