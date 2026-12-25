"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { CV_NAME } from "@/lib/cv";

let fallback = "";

// Marks this browser as the owner's once it has been signed in, and gives
// everyone else a random number that changes every day.
function visitor() {
  const day = new Date().toISOString().slice(0, 10);
  fallback ||= crypto.randomUUID();
  try {
    if (localStorage.getItem("pf-mine")) return null;
    const [was, id] = (localStorage.getItem("pf-visit") ?? "").split(" ");
    if (was === day && id) return id;
    localStorage.setItem("pf-visit", `${day} ${fallback}`);
  } catch {
    // storage is off: the number lasts as long as the page
  }
  return fallback;
}

function send(
  kind: string,
  label = "",
  referrer = "",
  path = location.pathname,
) {
  const id = visitor();
  if (!id) return;
  navigator.sendBeacon(
    "/api/hit",
    JSON.stringify({
      kind,
      label,
      referrer,
      path,
      visitor: id,
    }),
  );
}

// Counts page views, clicks, and how far down each page is read.
export default function Tracker() {
  const path = usePathname();
  const first = useRef(true);
  const last = useRef("");
  const admin = path === "/admin" || path.startsWith("/admin/");

  useEffect(() => {
    if (admin) {
      // signed in: every admin page but the login
      if (path !== "/admin/login")
        try {
          localStorage.setItem("pf-mine", "1");
        } catch {}
      return;
    }
    if (last.current === path) return;
    last.current = path;
    send("view", "", first.current ? document.referrer : "");
    first.current = false;
  }, [path, admin]);

  // each quarter of the page, once, as it comes into sight
  useEffect(() => {
    if (admin) return;
    let reached = 0;
    const look = () => {
      const seen = window.scrollY + window.innerHeight;
      const all = document.documentElement.scrollHeight;
      const depth = seen >= all - 4 ? 100 : (seen / all) * 100;
      while (reached < 100 && depth >= reached + 25) {
        reached += 25;
        send("scroll", String(reached), "", path);
      }
    };
    // a page that fits the screen is seen without scrolling; wait for it
    const wait = setTimeout(() => {
      look();
      window.addEventListener("scroll", look, { passive: true });
    }, 2000);
    return () => {
      clearTimeout(wait);
      window.removeEventListener("scroll", look);
    };
  }, [path, admin]);

  useEffect(() => {
    if (admin) return;
    const click = (e: MouseEvent) => {
      const at = (e.target as Element).closest?.<HTMLElement>(
        "a, button, summary, [data-track]",
      );
      if (!at) return;
      const kind =
        at.dataset.track ??
        (at.getAttribute("href")?.includes(CV_NAME) ? "cv" : "click");
      // the button's own words, never anything typed
      const words = at.getAttribute("aria-label") || at.textContent || "";
      send(
        kind,
        at.dataset.label ?? words.replace(/\s+/g, " ").trim().slice(0, 60),
      );
    };
    document.addEventListener("click", click, true);
    return () => document.removeEventListener("click", click, true);
  }, [admin]);

  return null;
}
