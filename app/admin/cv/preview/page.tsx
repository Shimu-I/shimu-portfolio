import Link from "next/link";
import Header from "@/components/Header";
import { requireAdmin } from "@/lib/auth";
import { cleanCv } from "@/lib/cv";
import { loadSetting } from "../../settings";
import LiveCv from "./LiveCv";

export default async function Preview({
  searchParams,
}: {
  searchParams: Promise<{ embed?: string }>;
}) {
  const { db } = await requireAdmin();
  const { row, draft } = await loadSetting(db, "cv");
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
        <Header />
      </div>
      <LiveCv file={cleanCv(draft ?? row?.value).value.file} />
    </>
  );
}
