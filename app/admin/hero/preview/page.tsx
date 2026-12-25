import Link from "next/link";
import Header from "@/components/Header";
import { requireAdmin } from "@/lib/auth";
import { cleanHero } from "@/lib/hero";
import { loadHero } from "../data";
import LiveHome from "./LiveHome";
import "../../../home.css";

export default async function Preview({
  searchParams,
}: {
  searchParams: Promise<{ embed?: string }>;
}) {
  const { db } = await requireAdmin();
  const { row, draft } = await loadHero(db);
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
        <Header />
      </div>
      <LiveHome hero={cleanHero(draft ?? row?.value).hero} />
    </>
  );
}
