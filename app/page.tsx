import HomeView from "@/components/views/HomeView";
import { cleanHero } from "@/lib/hero";
import { fetchSetting } from "@/lib/supabase";
import "./home.css";

export const revalidate = 60;

export default async function Home() {
  return <HomeView hero={cleanHero(await fetchSetting("hero")).hero} />;
}
