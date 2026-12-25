import Link from "next/link";
import Nav from "@/components/Nav";
import { requireAdmin } from "@/lib/auth";
import { cleanFooter } from "@/lib/footer";
import { snowPages } from "../snowPages";
import { loadSetting } from "../../settings";
import LiveFooter from "./LiveFooter";

export default async function Preview({
  searchParams,
}: {
  searchParams: Promise<{ embed?: string }>;
}) {
  const { db } = await requireAdmin();
  const [{ row, draft }, pages] = await Promise.all([
    loadSetting(db, "footer"),
    snowPages(),
  ]);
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
        <Nav />
      </div>
      <div className="cms-bottom">
        <LiveFooter
          footer={cleanFooter(draft ?? row?.value).value}
          pages={pages.map((p) => p.url)}
        />
      </div>
    </>
  );
}
