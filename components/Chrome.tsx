"use client";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

// The menu bar and footer belong to the public site, not to /admin.
export default function Chrome({ children }: { children: ReactNode }) {
  const path = usePathname();
  return path === "/admin" || path.startsWith("/admin/") ? null : children;
}
