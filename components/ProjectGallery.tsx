"use client";
/* eslint-disable @next/next/no-img-element -- local artwork */
import { useState, type PointerEvent } from "react";
import { filters, inFilter, type Filter, type Project } from "@/lib/projects";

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

export default function ProjectGallery({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState<Filter>("All");
  return (
    <div className="ct-body">
      <div className="gl-filters" role="group" aria-label="Filter projects">
        {filters.map((f) => (
          <button
            key={f}
            type="button"
            className="gl-chip"
            aria-pressed={f === filter}
            onClick={() => setFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>
      <div className="pj-grid">
        {inFilter(projects, filter).map((p, i) => (
          <article
            key={p.title}
            className="pj-card"
            onPointerMove={lean}
            onPointerLeave={rest}
          >
            <div className="pj-panel" aria-hidden="true">
              <img src={p.image} alt="" />
            </div>
            <div className="pj-body">
              <span className="pj-num" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h2>
                {p.links[0] ? (
                  <a href={p.links[0].url} target="_blank" rel="noopener">
                    {p.title}
                    <span aria-hidden="true">{"\u00a0"}↗</span>
                  </a>
                ) : (
                  p.title
                )}
              </h2>
              <p className="pj-sub">{p.subtitle}</p>
              <ul className="pj-tags">
                {p.tags.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
              <p className="pj-sum">{p.summary}</p>
              <div className="pj-links">
                {p.links.map((l) => (
                  <a key={l.url} href={l.url} target="_blank" rel="noopener">
                    {l.label}
                  </a>
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
