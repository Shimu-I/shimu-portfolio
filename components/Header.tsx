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
  const path = usePathname();
  const orbs = useRef<HTMLDivElement>(null);
  const [theme, setTheme] = useState("dark");
  const [open, setOpen] = useState(false);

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
    setTheme(document.documentElement.dataset.theme || "dark");
    return () => layer.replaceChildren();
  }, []);
  const toggle = () => {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("pf-theme", next);
    } catch {}
    setTheme(next);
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
