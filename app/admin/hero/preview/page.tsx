import Link from "next/link";
import Footer from "@/components/Footer";
import Nav from "@/components/Nav";
import { requireAdmin } from "@/lib/auth";
import { cleanHero } from "@/lib/hero";
import { cleanHome } from "@/lib/home";
import { loadSetting } from "../../settings";
import LiveHome from "./LiveHome";
import "../../../home.css";

export default async function Preview({
  searchParams,
}: {
  searchParams: Promise<{ embed?: string }>;
}) {
  const { db } = await requireAdmin();
  const [{ row, draft }, home] = await Promise.all([
    loadSetting(db, "hero"),
    loadSetting(db, "home"),
  ]);
  return (
    <>
      {!(await searchParams).embed && (
        <div className="cms-preview">
          <span>Preview. Visitors cannot see this.</span>
          <Link href="/admin/hero" className="cms-button">
            Back to editing
          </Link>
        </div>
      )}
      <div className="cms-still">
        <Nav />
      </div>
      <LiveHome
        hero={cleanHero(draft ?? row?.value).hero}
        home={cleanHome(home.row?.value).value}
      />
      <div className="cms-still">
        <Footer page="/" />
      </div>
    </>
  );
}
