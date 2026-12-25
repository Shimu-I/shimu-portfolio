"use client";
/* eslint-disable @next/next/no-img-element -- pictures come from any address */
import { useState } from "react";

export type Certificate = {
  id: string;
  title: string;
  summary: string;
  url: string | null;
  issuer?: string | null;
  issued?: string | null;
  category?: string | null;
  image?: string | null;
};

export default function CertificateGallery({
  items,
}: {
  items: Certificate[];
}) {
  const [filter, setFilter] = useState("All");
  const [list, setList] = useState(false);
  const categories = [
    "All",
    ...new Set(items.flatMap((c) => (c.category ? [c.category] : []))),
  ];
  const shown = items.filter((c) => filter === "All" || c.category === filter);

  if (items.length === 0)
    return (
      <div className="ct-body">
        <p className="ct-spot ct-panel ct-empty">
          Certificates will appear here soon.
        </p>
      </div>
    );
  return (
    <div className="ct-body">
      <div className="ce-bar">
        <div className="gl-filters" role="group" aria-label="Filter">
          {categories.map((f) => (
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
        <div className="gl-filters" role="group" aria-label="Layout">
          <button
            type="button"
            className="gl-chip"
            aria-pressed={!list}
            onClick={() => setList(false)}
          >
            ▦ Grid
          </button>
          <button
            type="button"
            className="gl-chip"
            aria-pressed={list}
            onClick={() => setList(true)}
          >
            ☰ List
          </button>
        </div>
      </div>
      <div className={list ? "ce-grid ce-list" : "ce-grid"}>
        {shown.map((c) => (
          <article key={c.id} className="ct-spot ce-card">
            <div className="ce-thumb">
              {c.image ? (
                <img src={c.image} alt={`${c.title} certificate`} />
              ) : (
                <div className="ce-paper" aria-hidden="true">
                  <b>{c.issuer}</b>
                  <span>{c.title}</span>
                  <i>✦</i>
                </div>
              )}
            </div>
            <div className="ce-info">
              <h3>{c.title}</h3>
              {c.issuer && <p>{c.issuer}</p>}
              {c.issued && <p className="ce-date">Issued: {c.issued}</p>}
              {c.summary && <p className="ce-date">{c.summary}</p>}
              {c.url && (
                <a href={c.url} target="_blank" rel="noopener">
                  View credential ↗
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
