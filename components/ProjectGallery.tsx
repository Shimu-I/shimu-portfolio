"use client";
/* eslint-disable @next/next/no-img-element -- local artwork */
import { useState, type PointerEvent } from "react";
import { tabs, type Project, type Tab } from "@/lib/projects";
import GitHub from "./GitHub";
import ProjectWindow from "./ProjectWindow";

const number = (i: number) => String(i + 1).padStart(2, "0");

// The card leans towards the pointer.
function lean(e: PointerEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  const x = ((e.clientX - r.left) / r.width) * 2 - 1;
  const y = ((e.clientY - r.top) / r.height) * 2 - 1;
  e.currentTarget.style.setProperty("--x", x.toFixed(2));
  e.currentTarget.style.setProperty("--y", y.toFixed(2));
}
function rest(e: PointerEvent<HTMLElement>) {
  e.currentTarget.style.setProperty("--x", "0");
  e.currentTarget.style.setProperty("--y", "0");
}

export default function ProjectGallery({
  projects,
  focus,
}: {
  projects: Project[];
  // The entry being edited in the admin: its tab is shown.
  focus?: string | null;
}) {
  const [picked, setTab] = useState<Tab | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const tab = picked ?? projects.find((p) => p.id === focus)?.tab ?? "software";
  const matches = projects.filter((p) => p.tab === tab);
  const chosen = matches.findIndex((p) => p.id === open);
  return (
    <div className="ct-body pj">
      <div className="pj-tabs" role="group" aria-label="Kind of project">
        {tabs.map(([value, name]) => (
          <button
            key={value}
            type="button"
            aria-pressed={value === tab}
            onClick={() => setTab(value)}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="pj-grid">
        {matches.map((p, i) => (
          <article
            key={p.id}
            className={p.photo ? "pj-card pj-photo" : "pj-card"}
            onPointerMove={lean}
            onPointerLeave={rest}
          >
            <div className="pj-panel" aria-hidden="true">
              <img src={p.image} alt="" />
              <div className="pj-fade" />
              <svg
                className="pj-rim"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
              >
                <path d="M32 0 L0 100" />
                <path d="M100 0 L68 100" />
              </svg>
            </div>
            <div className="pj-body">
              <span className="pj-num" aria-hidden="true">
                {number(i)}
              </span>
              <h2 className="pj-title">
                {p.title}
                <span className="pj-arrow" aria-hidden="true">
                  ↗
                </span>
              </h2>
              <p className="pj-desc">{p.subtitle}</p>
              <ul className="pj-tags">
                {p.tags.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
              <div className="pj-links">
                {p.code && (
                  <a href={p.code} target="_blank" rel="noopener">
                    <GitHub />
                    View Code
                  </a>
                )}
                <button type="button" onClick={() => setOpen(p.id)}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path d="M7 4.5v15l12-7.5z" strokeLinejoin="round" />
                  </svg>
                  Read More
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
      {matches.length === 0 && <p className="ct-empty">Nothing here yet.</p>}
      {chosen >= 0 && (
        <ProjectWindow
          project={matches[chosen]}
          number={number(chosen)}
          onClose={() => setOpen(null)}
        />
      )}
    </div>
  );
}
