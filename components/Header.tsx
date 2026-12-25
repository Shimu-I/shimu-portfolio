"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const links = [
  ["/", "Home"],
  ["/projects", "Projects"],
  ["/cv", "CV"],
  ["/certificates", "Certificates"],
  ["/contact", "Contact"],
];
export default function Header() {
  // When Vercel rebuilds the Home page in the background it calls it "/index".
  // Left as is, the server and browser pages differ and the theme is lost.
  const path = usePathname().replace(/^\/index$/, "/");
  const orbs = useRef<HTMLDivElement>(null);
  const [theme, setTheme] = useState("dark");
  const [open, setOpen] = useState(false);
  const [snow, setSnow] = useState(true);

  useEffect(() => {
    const layer = orbs.current!;
    for (let i = 0; i < 16; i++) {
      const o = document.createElement("div");
      const s = Math.random() * 14 + 4;
      o.className = "orb";
      o.style.cssText = `width:${s}px;height:${s}px;left:${Math.random() * 100}%;top:${Math.random() * 100}%;animation-duration:${9 + Math.random() * 13}s;animation-delay:-${Math.random() * 11}s;opacity:${0.05 + Math.random() * 0.07}`;
      layer.appendChild(o);
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reading browser storage after hydration
    // put the choices back if React had to redraw the page and dropped them
    const root = document.documentElement.dataset;
    try {
      root.theme ||= sessionStorage.getItem("pf-theme") || "dark";
      root.snow ||= localStorage.getItem("pf-snow") || "on";
    } catch {
      root.theme ||= "dark";
    }
    setTheme(root.theme);
    setSnow(root.snow !== "off");
    return () => layer.replaceChildren();
  }, []);
  const toggle = () => {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      sessionStorage.setItem("pf-theme", next);
    } catch {}
    setTheme(next);
  };
  const toggleSnow = () => {
    const next = snow ? "off" : "on";
    document.documentElement.dataset.snow = next;
    try {
      localStorage.setItem("pf-snow", next);
    } catch {}
    setSnow(!snow);
  };
  const active = (href: string) =>
    href === "/" ? path === "/" : path.startsWith(href);

  return (
    <>
      <div
        className="orbs-layer"
        id="orbs-layer"
        ref={orbs}
        aria-hidden="true"
      />
      <nav role="navigation" aria-label="Main navigation">
        <div className="nav-inner">
          <Link href="/" className="nav-logo">
            JSS<span>.</span>
          </Link>
          <div className="nav-links">
            {links.map(([href, label]) => (
              <Link
                key={href}
                href={href}
                className={"nav-link" + (active(href) ? " active" : "")}
              >
                {label}
              </Link>
            ))}
          </div>
          <div className="nav-actions">
            {path === "/" && (
              <button
                className="btn-theme btn-snow"
                aria-label="Falling snow"
                aria-pressed={snow}
                title={snow ? "Stop the snow" : "Let it snow"}
                onClick={toggleSnow}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 2v20M3.300 7l17.400 10M3.300 17L20.700 7M9 3.500l3 2.500 3-2.500M9 20.500l3-2.500 3 2.500M3.500 11l3.600-1.300L6.400 6M17.600 18l-.7-3.700 3.600-1.300M6.400 18l.7-3.700L3.500 13M20.500 11l-3.600-1.300.7-3.700" />
                </svg>
              </button>
            )}
            <button
              className="btn-theme"
              id="theme-toggle"
              aria-label="Toggle dark mode"
              onClick={toggle}
            >
              {theme === "dark" ? "☀️" : "🌙"}
            </button>
            <button
              className="hamburger"
              id="hamburger"
              aria-expanded={open}
              aria-label="Open menu"
              onClick={() => setOpen(!open)}
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>
      </nav>
      <div className={"mobile-nav" + (open ? " open" : "")} id="mobile-nav">
        {links.map(([href, label]) => (
          <Link
            key={href}
            href={href}
            className="mobile-nav-link"
            onClick={() => setOpen(false)}
          >
            {label}
          </Link>
        ))}
      </div>
    </>
  );
}
