"use client";
import { useEffect, useState } from "react";
import { usePreviewDrag } from "../../usePreviewDrag";
import { usePreviewShape } from "../../usePreviewShape";
import HomeView from "@/components/views/HomeView";
import type { Hero } from "@/lib/hero";
import type { OwnSection } from "@/lib/own";
import { cleanHome, type Home } from "@/lib/home";

// The Home page, redrawn with whatever is typed in the editor next to it.
export default function LiveSections({
  hero,
  home: saved,
  own,
}: {
  own: OwnSection[];
  hero: Hero;
  home: Home;
}) {
  const [home, setHome] = useState(saved);
  const [focus, setFocus] = useState("");
  usePreviewDrag(
    "sections",
    "education",
    "achievements",
    "references",
    "channels",
  );

  usePreviewShape("education", "achievements", "references");

  useEffect(() => {
    const listen = (e: MessageEvent) => {
      if (e.origin !== location.origin || e.data?.type !== "cms-values") return;
      setHome(cleanHome(e.data.values).value);
      setFocus(String(e.data.values.focus ?? ""));
    };
    window.addEventListener("message", listen);
    window.parent.postMessage({ type: "cms-ready" }, location.origin);
    return () => window.removeEventListener("message", listen);
  }, []);

  useEffect(() => {
    if (focus)
      document.getElementById(focus)?.scrollIntoView({ block: "start" });
  }, [focus]);

  return <HomeView hero={hero} home={home} own={own} />;
}
