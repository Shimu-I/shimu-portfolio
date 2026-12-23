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
const STEPS = [80, 90, 100, 110, 120, 130, 140, 150];
const DEFAULT = 110;

export default function Header() {
  const path = usePathname();
  const orbs = useRef<HTMLDivElement>(null);
  const [theme, setTheme] = useState("dark");
  const [size, setSize] = useState(DEFAULT);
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
    /* eslint-disable react-hooks/set-state-in-effect -- reading browser storage after hydration */
    setTheme(document.documentElement.dataset.theme || "dark");
    const saved = parseInt(localStorage.getItem("pf-fs-pct") || "", 10);
    if (STEPS.includes(saved)) setSize(saved);
    /* eslint-enable react-hooks/set-state-in-effect */
    return () => layer.replaceChildren();
  }, []);
  useEffect(() => {
    document.documentElement.style.fontSize = size + "%";
    try {
      localStorage.setItem("pf-fs-pct", String(size));
    } catch {}
  }, [size]);
  const bump = (d: number) =>
    setSize(
      STEPS[Math.max(0, Math.min(STEPS.length - 1, STEPS.indexOf(size) + d))],
    );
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
      <div id="font-toolbar" role="toolbar" aria-label="Font size controls">
        <span className="ft-label">Text Size</span>
        <div className="ft-btns">
          <button
            className="ft-btn"
            id="ft-dec"
            onClick={() => bump(-1)}
            disabled={size === STEPS[0]}
            aria-label="Decrease font size"
            title="Smaller text"
          >
            A−
          </button>
          <span className="ft-size-label" id="ft-display">
            {size}%
          </span>
          <button
            className="ft-btn"
            id="ft-inc"
            onClick={() => bump(1)}
            disabled={size === STEPS[STEPS.length - 1]}
            aria-label="Increase font size"
            title="Larger text"
          >
            A+
          </button>
          <div className="ft-divider" />
          <button
            className="ft-btn ft-reset"
            onClick={() => setSize(DEFAULT)}
            aria-label="Reset text size to 110%"
            title="Reset to default (110%)"
          >
            Reset
          </button>
        </div>
      </div>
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
