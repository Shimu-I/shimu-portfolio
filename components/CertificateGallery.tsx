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

// The filters from the supplied design.
const groups = [
  "AI & Machine Learning",
  "Data Science",
  "Research",
  "Development",
];

// Empty frames, shown until the first real certificate is added.
const slots: Certificate[] = groups.map((category) => ({
  id: category,
  title: "Certificate coming soon",
  summary: "",
  url: null,
  category,
}));

const icons = {
  Grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  List: "M8 6h13v1H8zM8 12h13v1H8zM8 18h13v1H8zM3 5h2v3H3zM3 11h2v3H3zM3 17h2v3H3z",
};

export default function CertificateGallery({
  items,
}: {
  items: Certificate[];
}) {
  const [filter, setFilter] = useState("All");
  const [list, setList] = useState(false);
  const all = items.length ? items : slots;
  const categories = new Set([
    "All",
    ...groups,
    ...all.flatMap((c) => (c.category ? [c.category] : [])),
  ]);
  const shown = all.filter((c) => filter === "All" || c.category === filter);

  return (
    <div className="ct-body ce">
      <div className="ce-bar">
        <div className="ce-chips" role="group" aria-label="Filter">
          {[...categories].map((f) => (
            <button
              key={f}
              type="button"
              className="ce-chip"
              aria-pressed={f === filter}
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>
        <div className="ce-views" role="group" aria-label="Layout">
          {(["Grid", "List"] as const).map((v) => (
            <button
              key={v}
              type="button"
              className="ce-view"
              aria-label={v}
              aria-pressed={list === (v === "List")}
              onClick={() => setList(v === "List")}
            >
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d={icons[v]} />
              </svg>
            </button>
          ))}
        </div>
      </div>
      <div className={list ? "ce-grid ce-list" : "ce-grid"}>
        {shown.map((c) => (
          <article key={c.id} className="ce-card" data-drag={`cards:${c.id}`}>
            <div className="ce-thumb">
              {c.image ? (
                <img src={c.image} alt={`${c.title} certificate`} />
              ) : (
                <div className="ce-paper" aria-hidden="true">
                  <b>{c.issuer}</b>
                  {items.length > 0 && <span>{c.title}</span>}
                  <s />
                  <s />
                  <i>✦</i>
                </div>
              )}
            </div>
            <div className="ce-info">
              <h3>{c.title}</h3>
              <p>{c.issuer || c.category}</p>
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
      {shown.length === 0 && <p className="ct-empty">Nothing here yet.</p>}
    </div>
  );
}
