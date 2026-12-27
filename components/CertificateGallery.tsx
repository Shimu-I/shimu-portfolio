"use client";
/* eslint-disable @next/next/no-img-element -- pictures come from any address */
import { useState } from "react";
import { sampleCertificates, sampleCounts } from "@/lib/sample-certificates";
import CertificateFull from "./CertificateFull";

export type Certificate = {
  id: string;
  title: string;
  summary: string;
  url: string | null;
  issuer?: string | null;
  issued?: string | null;
  category?: string | null;
  image?: string | null;
  sample?: boolean;
  label?: string;
  icon?: string;
};

// The filters of the supplied design. Other categories join them when used.
const groups = ["Machine Learning", "Data Science", "Python", "AI & LLMs"];
const headings: Record<string, string> = { Python: "Python & Programming" };

const icons = {
  Gallery: "M4 5h16v14H4zM4 16l5-5 4 4 2-2 5 5M15.5 9.5h.01",
  Directory: "M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01",
  calendar: "M4 6h16v14H4zM4 10h16M8 3v5M16 3v5M8 14h.01M12 14h.01M16 14h.01",
};
function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={icons[name]} />
    </svg>
  );
}

const two = (n: number) => String(n).padStart(2, "0");
const groupOf = (c: Certificate) => c.category || "Other";
// the little square before a title: the first letter of who issued it
const mark = (c: Certificate) => c.icon || (c.issuer || "✦").trim().charAt(0);

function Link({ c, text }: { c: Certificate; text: string }) {
  if (c.sample) return <span className="ce-sample">Sample</span>;
  return c.url ? (
    <a
      className="ce-link"
      href={c.url}
      target="_blank"
      rel="noopener"
      data-track="certificate"
      data-label={c.title}
    >
      {text} <span aria-hidden="true">↗</span>
    </a>
  ) : null;
}

// stands in for a certificate that has no picture
function Paper({ c, tone }: { c: Certificate; tone: number }) {
  return (
    <div
      className="ce-paper"
      data-tone={tone % 6}
      data-issuer={c.issuer}
      aria-hidden="true"
    >
      <b>{c.issuer}</b>
      <span>{c.title}</span>
    </div>
  );
}

export default function CertificateGallery({
  items,
}: {
  items: Certificate[];
}) {
  const [filter, setFilter] = useState("All");
  const [directory, setDirectory] = useState(false);
  // the certificate shown in full, and the small picture it came from
  const [full, setFull] = useState<{ c: Certificate; from: HTMLElement }>();
  const all = items.length ? items : sampleCertificates;
  const categories = [...new Set([...groups, ...all.map(groupOf)])];
  const shown = all.filter((c) => filter === "All" || groupOf(c) === filter);
  const counts = items.length
    ? [
        items.length,
        new Set(items.flatMap((c) => c.category || [])).size,
        new Set(items.flatMap((c) => c.issuer?.trim() || [])).size,
      ]
    : sampleCounts;
  const stats = ["Certificates", "Learning domains", "Platforms"].map(
    (label, i) => [counts[i], label] as const,
  );

  // covers the small picture, or the name in the directory
  const opener = (c: Certificate) => (
    <button
      type="button"
      className="ce-open"
      aria-label={`View ${c.title} in full`}
      aria-haspopup="dialog"
      data-track={c.sample ? undefined : "certificate"}
      data-label={c.title}
      onClick={(e) => {
        const card = e.currentTarget.closest(".ce-card")!;
        const from = card.querySelector<HTMLElement>(".ce-thumb, i")!;
        setFull({ c, from });
      }}
    />
  );

  const filters = (
    <div className="ce-chips" role="group" aria-label="Filter">
      {["All", ...categories].map((f) => (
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
  );
  const views = (
    <div className="ce-views" role="group" aria-label="Layout">
      {(["Gallery", "Directory"] as const).map((v) => (
        <button
          key={v}
          type="button"
          className="ce-view"
          aria-pressed={directory === (v === "Directory")}
          onClick={() => setDirectory(v === "Directory")}
        >
          <Icon name={v} />
          {v}
        </button>
      ))}
    </div>
  );

  return (
    <div className="ce">
      <dl className="ce-stats">
        {stats.map(([n, label]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{two(n)}</dd>
          </div>
        ))}
      </dl>

      <div className={directory ? "ce-body ce-directory" : "ce-body"}>
        {!items.length && (
          <p className="ce-note">
            Sample entries, shown until real certificates are added.
          </p>
        )}
        {directory ? (
          <>
            <div className="ce-head">
              <div>
                <p className="ce-kicker">Certificate index</p>
                <h2>
                  Learning, <em>Documented.</em>
                </h2>
              </div>
              {views}
            </div>
            <div className="ce-bar">{filters}</div>
            {categories.map((g) => {
              const rows = shown.filter((c) => groupOf(c) === g);
              if (!rows.length) return null;
              return (
                <section key={g} className="ce-group">
                  <h3>
                    {headings[g] ?? g} <span>{two(rows.length)}</span>
                  </h3>
                  <ul>
                    {rows.map((c) => (
                      <li
                        key={c.id}
                        className="ce-card"
                        data-drag={c.sample ? undefined : `cards:${c.id}`}
                      >
                        <i aria-hidden="true">{mark(c)}</i>
                        <h4>{c.title}</h4>
                        <span>{c.issuer}</span>
                        <span>{c.issued}</span>
                        <Link c={c} text="View credential" />
                        {opener(c)}
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </>
        ) : (
          <>
            <div className="ce-bar">
              {filters}
              {views}
            </div>
            <div className="ce-grid">
              {shown.map((c) => (
                <article
                  key={c.id}
                  className="ce-card"
                  data-drag={c.sample ? undefined : `cards:${c.id}`}
                >
                  <div className="ce-thumb">
                    {c.image ? (
                      <img src={c.image} alt={`${c.title} certificate`} />
                    ) : (
                      <Paper c={c} tone={all.indexOf(c)} />
                    )}
                    {c.sample && <em>Sample</em>}
                    {opener(c)}
                  </div>
                  <div className="ce-title">
                    <i aria-hidden="true">{mark(c)}</i>
                    <h3>{c.title}</h3>
                  </div>
                  <p>
                    {[c.issuer, c.label ?? c.category]
                      .filter(Boolean)
                      .join(" • ")}
                  </p>
                  {c.summary && <p>{c.summary}</p>}
                  <div className="ce-foot">
                    {c.issued && (
                      <span>
                        <Icon name="calendar" />
                        {c.issued}
                      </span>
                    )}
                    <Link c={c} text="View Credential" />
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
        {shown.length === 0 && <p className="ct-empty">Nothing here yet.</p>}
      </div>
      {full && (
        <CertificateFull
          {...full.c}
          from={full.from}
          paper={<Paper c={full.c} tone={all.indexOf(full.c)} />}
          onClose={() => setFull(undefined)}
        />
      )}
    </div>
  );
}
