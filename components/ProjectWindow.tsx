"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { blocks, type Project } from "@/lib/projects";
import GitHub from "./GitHub";

// The "Read More" window: a contents menu beside the project's sections.
export default function ProjectWindow({
  project,
  number,
  onClose,
  section,
}: {
  // the section to show, while it is being typed in the admin
  section?: number;
  project: Project;
  number: string;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  const { title, label, code, more, sections } = project;

  // Escape closes it, and the page behind stays still.
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    const key = (e: KeyboardEvent) => e.key === "Escape" && close.current();
    const page = document.documentElement;
    page.style.overflow = "hidden";
    window.addEventListener("keydown", key);
    // not while typing in the editor beside a preview
    if (window.parent === window) dialog.current!.focus();
    return () => {
      page.style.overflow = "";
      window.removeEventListener("keydown", key);
      before?.focus();
    };
  }, []);

  const parts = () => Array.from(body.current!.querySelectorAll("section"));
  // Marks the section being read; at the very end that is the last one.
  const follow = () => {
    const box = body.current!;
    const end = box.scrollTop + box.clientHeight >= box.scrollHeight - 2;
    const line = box.getBoundingClientRect().top + 60;
    const all = parts();
    setCurrent(
      end
        ? all.length - 1
        : Math.max(
            0,
            all.filter((s) => s.getBoundingClientRect().top <= line).length - 1,
          ),
    );
  };

  useEffect(() => {
    if (section === undefined) return;
    const box = body.current!;
    const part = box.querySelectorAll("section")[section];
    if (part) box.scrollTop = part.offsetTop - box.offsetTop;
  }, [section]);

  const github = /(^|\/\/|\.)github\.com\//.test(code);
  return createPortal(
    <div
      className="pw-shade"
      // A click on the dimmed page around the window closes it.
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={dialog}
        className="pw"
        role="dialog"
        aria-labelledby="pw-title"
        tabIndex={-1}
      >
        <header className="pw-head">
          <span className="pw-num" aria-hidden="true">
            {number}
          </span>
          <div className="pw-name">
            <p>{label}</p>
            <h2 id="pw-title">{title}</h2>
          </div>
          <div className="pw-actions">
            {code && (
              <a href={code} target="_blank" rel="noopener" className="pw-main">
                {github && <GitHub />}
                {github ? "GitHub" : "View Code"}
              </a>
            )}
            {more && (
              <a href={more} target="_blank" rel="noopener">
                Learn More
              </a>
            )}
          </div>
          <button
            type="button"
            className="pw-close"
            aria-label="Close"
            onClick={onClose}
          >
            ✕
          </button>
        </header>
        <nav className="pw-menu" aria-label="Contents">
          <p>Contents</p>
          {sections.map((s, i) => (
            <button
              key={s.name}
              type="button"
              aria-current={i === current || undefined}
              onClick={() => {
                setCurrent(i);
                parts()[i].scrollIntoView({
                  behavior: "smooth",
                  block: "start",
                });
              }}
            >
              {s.name}
            </button>
          ))}
        </nav>
        <div className="pw-body" ref={body} onScroll={follow}>
          {sections.map((s) => (
            <section key={s.name}>
              <h3>{s.name}</h3>
              {!s.text && <p className="pw-soon">Coming soon.</p>}
              {blocks(s.text).map((b, i) =>
                "items" in b ? (
                  <ul key={i}>
                    {b.items.map((item, j) => (
                      <li key={j}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p key={i}>{b.text}</p>
                ),
              )}
            </section>
          ))}
        </div>
      </div>
    </div>,
    document.body,
  );
}
