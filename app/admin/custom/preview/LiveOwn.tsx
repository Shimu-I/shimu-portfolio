"use client";
import { useEffect, useState } from "react";
import OwnPageView from "@/components/OwnPageView";
import HomeView from "@/components/views/HomeView";
import type { Hero } from "@/lib/hero";
import type { Home } from "@/lib/home";
import { anchors, cleanOwn, type Own } from "@/lib/own";

// The page the edited section is on, redrawn with what is typed.
export default function LiveOwn({
  hero,
  home,
  own: saved,
}: {
  hero: Hero;
  home: Home;
  own: Own;
}) {
  const [own, setOwn] = useState(saved);
  const [focus, setFocus] = useState("home");

  useEffect(() => {
    const listen = (e: MessageEvent) => {
      if (e.origin !== location.origin || e.data?.type !== "cms-values") return;
      setOwn(cleanOwn(e.data.values).value);
      setFocus(String(e.data.values.focus ?? "home"));
    };
    window.addEventListener("message", listen);
    window.parent.postMessage({ type: "cms-ready" }, location.origin);
    return () => window.removeEventListener("message", listen);
  }, []);

  const page = own.pages.find((p) => p.address === focus);
  // on Home, come to the first of your own sections
  const at = own.sections.findIndex((s) => s.where === "home");
  const first = page || at < 0 ? "" : anchors(own.sections)[at];
  useEffect(() => {
    if (first) document.getElementById(first)?.scrollIntoView();
  }, [first]);

  return page ? (
    <OwnPageView key={page.address} page={page} own={own} />
  ) : (
    <HomeView hero={hero} home={home} own={own.sections} />
  );
}
