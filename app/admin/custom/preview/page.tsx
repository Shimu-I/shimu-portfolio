import Nav from "@/components/Nav";
import { requireAdmin } from "@/lib/auth";
import { cleanHero } from "@/lib/hero";
import { cleanHome } from "@/lib/home";
import { cleanOwn } from "@/lib/own";
import PreviewBar from "../../PreviewBar";
import { loadSetting } from "../../settings";
import LiveOwn from "./LiveOwn";
import "../../../home.css";
import "../../../own.css";

export default async function Preview({
  searchParams,
}: {
  searchParams: Promise<{ embed?: string }>;
}) {
  const { db } = await requireAdmin();
  const [hero, home, { row, draft }] = await Promise.all([
    loadSetting(db, "hero"),
    loadSetting(db, "home"),
    loadSetting(db, "custom"),
  ]);
  return (
    <>
      {!(await searchParams).embed && <PreviewBar back="/admin/custom" />}
      <div className="cms-still">
        <Nav />
      </div>
      <LiveOwn
        hero={cleanHero(hero.row?.value).hero}
        home={cleanHome(home.row?.value).value}
        own={cleanOwn(draft ?? row?.value).value}
      />
    </>
  );
}
