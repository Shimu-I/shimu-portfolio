import Link from "next/link";
import Header from "@/components/Header";
import { requireAdmin } from "@/lib/auth";
import { cleanFooter } from "@/lib/footer";
import { loadSetting } from "../../settings";
import LiveFooter from "./LiveFooter";

export default async function Preview({
  searchParams,
}: {
  searchParams: Promise<{ embed?: string }>;
}) {
  const { db } = await requireAdmin();
  const { row, draft } = await loadSetting(db, "footer");
  return (
    <>
      {!(await searchParams).embed && (
        <div className="cms-preview">
          <span>Preview. Visitors cannot see this.</span>
          <Link href="/admin/footer" className="cms-button">
            Back to editing
          </Link>
        </div>
      )}
      <div className="cms-still">
        <Header />
      </div>
      <div className="cms-bottom">
        <LiveFooter footer={cleanFooter(draft ?? row?.value).value} />
      </div>
    </>
  );
}
