"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { makeNeuralCT } from "@/lib/neural";

// The constellation behind every page but Home, which draws its own. It lives
// outside the pages, so the stars stay put while one page changes to the next.
function Sky() {
  const sky = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => makeNeuralCT(canvas.current, sky.current, "site-sky"), []);
  return (
    <div className="ct-sky active" id="site-sky" ref={sky} aria-hidden="true">
      <canvas className="ct-neural" ref={canvas} />
    </div>
  );
}

export default function SiteSky() {
  const path = usePathname();
  // the admin shows it only in its previews of those pages
  const none = path.startsWith("/admin")
    ? !/^\/admin\/(projects|certificates|cv|contact|pages|custom)\/preview/.test(
        path,
      )
    : path === "/" || path === "/index";
  return none ? null : <Sky />;
}
