"use client";
import { useEffect, useState } from "react";
import { usePreviewDrag } from "../../usePreviewDrag";
import { usePreviewShape } from "../../usePreviewShape";
import HomeView from "@/components/views/HomeView";
import { cleanHero, type Hero } from "@/lib/hero";
import type { Home } from "@/lib/home";

// The Home page, redrawn with whatever is typed in the editor next to it.
export default function LiveHome({
  hero: saved,
  home,
}: {
  hero: Hero;
  home: Home;
}) {
  const [hero, setHero] = useState(saved);
  usePreviewDrag("chips", "buttons", "stats");
  usePreviewShape("chips", "buttons", "stats");
  useEffect(() => {
    const listen = (e: MessageEvent) => {
      if (e.origin !== location.origin || e.data?.type !== "cms-values") return;
      const typed = e.data.values as Hero;
      const next = cleanHero(typed).hero;
      // a picture chosen but not yet saved lives only in this browser
      if (typed.background?.startsWith("blob:"))
        next.background = typed.background;
      setHero(next);
    };
    window.addEventListener("message", listen);
    window.parent.postMessage({ type: "cms-ready" }, location.origin);
    return () => window.removeEventListener("message", listen);
  }, []);
  return <HomeView hero={hero} home={home} />;
}
