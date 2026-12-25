"use client";
import { usePathname } from "next/navigation";
import Snow from "@/components/Snow";
import type { Hero } from "@/lib/hero";

// The falling snow of every page but Home, which draws its own.
export default function SiteSnow({ settings }: { settings: Hero["snow"] }) {
  const path = usePathname();
  if (path === "/" || path === "/index") return null;
  // tells the menu bar to hide its snow button when the admin turns snow off
  if (!settings.on) return <span data-no-snow hidden />;
  return <Snow settings={settings} />;
}
