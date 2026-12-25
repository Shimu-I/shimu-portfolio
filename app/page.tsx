import HomeView from "@/components/views/HomeView";
import { cleanHero } from "@/lib/hero";
import { cleanHome } from "@/lib/home";
import { fetchSetting } from "@/lib/supabase";
import "./home.css";

export const revalidate = 60;

export default async function Home() {
  const [hero, home] = await Promise.all([
    fetchSetting("hero"),
    fetchSetting("home"),
  ]);
  return <HomeView hero={cleanHero(hero).hero} home={cleanHome(home).value} />;
}
