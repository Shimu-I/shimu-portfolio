"use client";
import { useEffect, useRef, useState } from "react";
import { blocks, type Project } from "@/lib/projects";
import GitHub from "./GitHub";

// The "Read More" window: a contents menu beside the project's sections.
export default function ProjectWindow({
  project,
  number,
  onClose,
}: {
  project: Project;
  number: string;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  const { title, label, code, more, sections } = project;

  useEffect(() => {
    const node = dialog.current!;
    if (!node.open) node.showModal();
    const page = document.documentElement;
    page.style.overflow = "hidden";
    return () => {
      page.style.overflow = "";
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

  const github = /(^|\/\/|\.)github\.com\//.test(code);
  return (
    <dialog
      ref={dialog}
      className="pw"
      aria-labelledby="pw-title"
      onClose={onClose}
      // A click on the dimmed page around the window closes it.
      onClick={(e) => e.target === dialog.current && onClose()}
    >
      <div className="pw-box">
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
    </dialog>
  );
}
