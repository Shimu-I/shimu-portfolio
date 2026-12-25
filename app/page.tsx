import HomeView from "@/components/views/HomeView";
import { cleanHero } from "@/lib/hero";
import { cleanHome } from "@/lib/home";
import { getOwn } from "@/lib/site-server";
import { fetchSetting } from "@/lib/supabase";
import "./home.css";
import "./own.css";

export const revalidate = 60;

export default async function Home() {
  const [hero, home, own] = await Promise.all([
    fetchSetting("hero"),
    fetchSetting("home"),
    getOwn(),
  ]);
  return (
    <HomeView
      hero={cleanHero(hero).hero}
      home={cleanHome(home).value}
      own={own.sections}
    />
  );
}
