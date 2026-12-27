import Link from "next/link";
import Footer from "@/components/Footer";
import Nav from "@/components/Nav";
import { requireAdmin } from "@/lib/auth";
import { cleanHero } from "@/lib/hero";
import { cleanHome } from "@/lib/home";
import { loadSetting } from "../../settings";
import { getOwn } from "@/lib/site-server";
import LiveSections from "./LiveSections";
import "../../../home.css";
import "../../../own.css";

export default async function Preview({
  searchParams,
}: {
  searchParams: Promise<{ embed?: string }>;
}) {
  const { db } = await requireAdmin();
  const [hero, { row, draft }] = await Promise.all([
    loadSetting(db, "hero"),
    loadSetting(db, "home"),
  ]);
  const own = await getOwn();
  return (
    <>
      {!(await searchParams).embed && (
        <div className="cms-preview">
          <span>Preview. Visitors cannot see this.</span>
          <Link href="/admin/home" className="cms-button">
            Back to editing
          </Link>
        </div>
      )}
      <div className="cms-still">
        <Nav />
      </div>
      <LiveSections
        own={own.sections}
        hero={cleanHero(hero.row?.value).hero}
        home={cleanHome(draft ?? row?.value).value}
      />
      <div className="cms-still">
        <Footer page="/" />
      </div>
    </>
  );
}
