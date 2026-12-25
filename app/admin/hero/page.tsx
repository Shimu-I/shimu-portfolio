import { cleanHero } from "@/lib/hero";
import SettingPage from "../SettingPage";
import HeroForm from "./HeroForm";

export default async function HeroPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  return (
    <SettingPage
      setting="hero"
      title="Hero Section"
      saved={(await searchParams).saved}
      form={(value, history) => {
        const { hero } = cleanHero(value);
        return (
          <HeroForm key={JSON.stringify(hero)} hero={hero}>
            {history}
          </HeroForm>
        );
      }}
    />
  );
}
