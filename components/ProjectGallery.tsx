"use client";
/* eslint-disable @next/next/no-img-element -- local artwork */
import { useState, type PointerEvent } from "react";
import { filters, inFilter, type Filter, type Project } from "@/lib/projects";

const icons: Partial<Record<Filter, string>> = {
  Research:
    "M9 3h6M10 3v6L4.5 19a1.5 1.5 0 0 0 1.3 2.2h12.4a1.5 1.5 0 0 0 1.3-2.2L14 9V3M7.5 15h9",
  "ML / AI":
    "M7 7h10v10H7zM9 3v2M15 3v2M9 19v2M15 19v2M3 9h2M3 15h2M19 9h2M19 15h2M10 11h4M10 13.5h2.5",
  "Computer Vision":
    "M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z",
  Software: "M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16",
  Others:
    "M12 2.5l8.5 4.7v9.6L12 21.5l-8.5-4.7V7.2zM12 12l8.5-4.8M12 12v9.5M12 12L3.5 7.2",
};

const github =
  "M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.69 1.25 3.35.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.62 1.58.23 2.75.11 3.04.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z";

function Icon({ d }: { d: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}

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
  const [all, setAll] = useState(false);
  const matches = inFilter(projects, filter);
  // Like the design: three featured cards until "Explore All" is pressed.
  const short = filter === "All" && !all;
  return (
    <div className="ct-body pj">
      <div className="pj-filters" role="group" aria-label="Filter projects">
        {filters.map((f) => (
          <button
            key={f}
            type="button"
            className="pj-chip"
            aria-pressed={f === filter}
            onClick={() => setFilter(f)}
          >
            {icons[f] && <Icon d={icons[f]} />}
            {f}
          </button>
        ))}
        <span className="pj-fline" aria-hidden="true" />
      </div>
      <div className="pj-grid">
        {(short ? matches.slice(0, 3) : matches).map((p, i) => (
          <article
            key={p.title}
            className="pj-card"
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
                {String(i + 1).padStart(2, "0")}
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
              <div className="pj-rule" />
              <p className="pj-sum">{p.summary}</p>
              <div className="pj-links">
                {p.links.map((l) => (
                  <a key={l.label} href={l.url} target="_blank" rel="noopener">
                    {l.label === "Learn More" ? (
                      <Icon d="M7 4.5v15l12-7.5z" />
                    ) : (
                      <svg viewBox="0 0 24 24" fill="currentColor">
                        <path d={github} />
                      </svg>
                    )}
                    {l.label}
                  </a>
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>
      {matches.length === 0 && <p className="ct-empty">Nothing here yet.</p>}
      {short && matches.length > 3 && (
        <div className="pj-cta">
          <button type="button" onClick={() => setAll(true)}>
            Explore All Projects →
          </button>
        </div>
      )}
    </div>
  );
}
