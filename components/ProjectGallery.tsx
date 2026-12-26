"use client";
/* eslint-disable @next/next/no-img-element -- local artwork */
import { useState, type PointerEvent } from "react";
import type { Buttons, Project } from "@/lib/projects";
import GitHub from "./GitHub";
import ProjectWindow from "./ProjectWindow";

const number = (i: number) => String(i + 1).padStart(2, "0");

const icons: Record<string, string> = {
  research:
    "M9 3h6M10 3v6L4.5 19a1.5 1.5 0 0 0 1.3 2.2h12.4a1.5 1.5 0 0 0 1.3-2.2L14 9V3M7.5 15h9",
  ml: "M7 7h10v10H7zM9 3v2M15 3v2M9 19v2M15 19v2M3 9h2M3 15h2M19 9h2M19 15h2M10 11h4M10 13.5h2.5",
  vision:
    "M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z",
  software: "M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16",
  thesis:
    "M12 4 1.5 9 12 14l10.5-5zM6 11.5V17c3.5 2.7 8.5 2.7 12 0v-5.5M22.5 9v6",
  others:
    "M12 2.5l8.5 4.7v9.6L12 21.5l-8.5-4.7V7.2zM12 12l8.5-4.8M12 12v9.5M12 12L3.5 7.2",
};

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
  buttons,
  focus,
  reading,
}: {
  projects: Project[];
  buttons: Buttons;
  // The entry being edited in the admin: its tab is shown.
  focus?: string | null;
  // and the Read More section being typed there
  reading?: { id: string; section: number } | null;
}) {
  const [picked, setTab] = useState<string | null>(null);
  const [wanted, setFilter] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  // opens and closes with the typing; visitors never pass `reading`
  const [followed, setFollowed] = useState<string | null>(null);
  const wantedId = reading?.id ?? null;
  if (wantedId !== followed) {
    setFollowed(wantedId);
    setOpen(wantedId);
  }
  const tab =
    buttons.tabs.find((t) => t.id === picked)?.id ??
    projects.find((p) => p.id === focus)?.tab ??
    buttons.open;
  // All six buttons always show. "All" lists the open tab; any other button
  // looks through every project, as the filters did before there were tabs.
  const filter = buttons.filters.some((f) => f.id === wanted) ? wanted : "";
  const matches = filter
    ? projects.filter((p) => p.filters.includes(filter))
    : projects.filter((p) => p.tab === tab);
  const chosen = matches.findIndex((p) => p.id === open);
  return (
    <div className="ct-body pj">
      <div className="pj-tabs" role="group" aria-label="Kind of project">
        {buttons.tabs.map((t, i) => (
          <button
            key={t.id}
            type="button"
            aria-pressed={!filter && t.id === tab}
            onClick={() => {
              setTab(t.id);
              setFilter("");
            }}
            data-drag={`tabs:${i}`}
          >
            {t.name}
          </button>
        ))}
      </div>
      {buttons.filters.length > 0 && (
        <div className="pj-filters" role="group" aria-label="Filter projects">
          {[{ id: "", name: "All" }, ...buttons.filters].map((f, i) => (
            <button
              key={f.id}
              type="button"
              className="pj-chip"
              aria-pressed={f.id === filter}
              onClick={() => setFilter(f.id)}
              // "All" stays first
              data-drag={i ? `filters:${i - 1}` : undefined}
            >
              {f.id && (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d={icons[f.id] ?? icons.others} />
                </svg>
              )}
              {f.name}
            </button>
          ))}
          <span className="pj-fline" aria-hidden="true" />
        </div>
      )}
      <div className="pj-grid">
        {matches.map((p, i) => (
          <article
            key={p.id}
            className={p.photo ? "pj-card pj-photo" : "pj-card"}
            onPointerMove={lean}
            onPointerLeave={rest}
            data-drag={`cards:${p.id}`}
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
                  <a
                    href={p.code}
                    target="_blank"
                    rel="noopener"
                    data-track="project"
                    data-label={p.title}
                  >
                    <GitHub />
                    View Code
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setOpen(p.id)}
                  data-track="project"
                  data-label={p.title}
                >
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
          icon={icons[matches[chosen].tab] ?? icons.others}
          onClose={() => setOpen(null)}
          section={reading?.id === open ? reading?.section : undefined}
        />
      )}
    </div>
  );
}
