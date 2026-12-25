import { cleanHero } from "@/lib/hero";
import { fetchSetting } from "@/lib/supabase";
import SiteSnow from "./SiteSnow";

export default async function PageSnow() {
  // it is on every page, so a database hiccup must not take the page down
  const stored = await fetchSetting("hero").catch(() => null);
  return <SiteSnow settings={cleanHero(stored).hero.snow} />;
}
