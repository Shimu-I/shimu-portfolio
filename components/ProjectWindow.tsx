"use client";
/* eslint-disable @next/next/no-img-element -- local artwork */
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { blocks, type Project, type Section } from "@/lib/projects";
import { sampleFacts, sampleText, sampleTiles } from "@/lib/sample-project";
import GitHub from "./GitHub";

function Icon({ d }: { d: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}

const Sample = () => <small className="pw-sample">Sample</small>;

// the colours of the "Frontend: ..." rows, in turn
const colours = 5;

function Card({ id, name, text, title }: Section & { title: string }) {
  // an empty section shows dummy text for now
  const shown = text || sampleText(title, id);
  const lines = blocks(shown);
  return (
    <section data-column={id}>
      <h3>{name}</h3>
      {!text && shown && <Sample />}
      {!shown && <p className="pw-soon">Coming soon.</p>}
      {lines.map((b, i) => {
        if ("items" in b)
          return (
            <ul key={i}>
              {b.items.map((item, j) => (
                <li key={j}>{item}</li>
              ))}
            </ul>
          );
        const row =
          id === "tech_stack" && /^([^:]{2,24}):\s*(.+)$/.exec(b.text);
        return row ? (
          <p key={i} className="pw-row" data-colour={i % colours}>
            <b>{row[1]}</b>
            <span>{row[2]}</span>
          </p>
        ) : (
          <p key={i}>{b.text}</p>
        );
      })}
    </section>
  );
}

// The "Read More" window: the project at the top, then its sections as tabs.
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
  const [tab, setTab] = useState("");
  const { title, label, code, more, image, sections } = project;
  // while a section is typed in the admin, it is the one brought into view
  const typing = section === undefined ? undefined : sections[section];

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
      before?.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    if (section === undefined) return;
    dialog
      .current!.querySelectorAll("section")
      [section]?.scrollIntoView({ block: "nearest" });
  }, [section]);

  const github = /(^|\/\/|\.)github\.com\//.test(code);
  // the last word of the title is blue, as in the page headings
  const cut = title.lastIndexOf(" ") + 1;
  const facts = project.facts
    .map((f) => {
      const sample = sampleFacts[f.id] ?? "";
      return { ...f, value: f.text || sample, sample: !f.text && !!sample };
    })
    .filter((f) => f.value);
  const tiles = project.highlights.length
    ? project.highlights.map((h) => [h.name, h.text])
    : (sampleTiles[title] ?? []);
  const tabs = [...new Set(sections.flatMap((s) => s.tab ?? []))];
  // the Summary tab, "", lists everything
  const at = typing || !tabs.includes(tab) ? "" : tab;
  // tags listed for an empty Tech Stack are drawn grouped, where we can
  const asTags = project.tags.map((t) => `- ${t}`).join("\n");
  const shown = sections
    .filter((s) => !at || s.tab === at)
    .map((s) =>
      s.id === "tech_stack" && s.text === asTags
        ? { ...s, text: sampleText(title, s.id) || s.text }
        : s,
    );
  return createPortal(
    <div
      className="pw-shade"
      // A click on the dimmed page around the window closes it.
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={dialog}
        className={project.wholeScroll ? "pw" : "pw pw-inner"}
        role="dialog"
        aria-labelledby="pw-title"
        tabIndex={-1}
      >
        <button
          type="button"
          className="pw-close"
          aria-label="Close"
          onClick={onClose}
        >
          <Icon d="M5 5l14 14M19 5L5 19" />
        </button>
        <div className="pw-scroll">
          <header className="pw-head">
            <div className={project.photo ? "pw-art" : "pw-art pw-drawn"}>
              <img src={image} alt="" />
            </div>
            <p className="pw-kind">
              <b aria-hidden="true">{number}</b>
              {label}
            </p>
            <h2 id="pw-title">
              {title.slice(0, cut)}
              {cut ? <em>{title.slice(cut)}</em> : title}
            </h2>
            <p className="pw-sub">{project.subtitle}</p>
            <div className="pw-actions">
              {code && (
                <a
                  href={code}
                  target="_blank"
                  rel="noopener"
                  className="pw-main"
                  data-track="project"
                  data-label={title}
                >
                  {github && <GitHub />}
                  {project.codeText ||
                    (github ? "View on GitHub" : "View Code")}
                </a>
              )}
              {more && (
                <a
                  href={more}
                  target="_blank"
                  rel="noopener"
                  data-track="project"
                  data-label={title}
                >
                  {project.moreText || "Learn More"}
                </a>
              )}
              <ul>
                {facts.map((f) => (
                  <li key={f.id} data-fact={f.id} title={f.name}>
                    <span className="pw-hidden">{f.name}: </span>
                    {f.value}
                    {f.sample && <Sample />}
                  </li>
                ))}
              </ul>
            </div>
          </header>
          {tiles.length > 0 && (
            <ul className="pw-tiles">
              {tiles.map(([value, text], i) => (
                <li key={i}>
                  <b>{value}</b>
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          )}
          <div className="pw-tabs" role="group" aria-label="Contents">
            {["", ...tabs].map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={t === at}
                onClick={() => setTab(t)}
              >
                {t || "Summary"}
              </button>
            ))}
          </div>
          {/* a new one for each tab, so it starts at the top */}
          <div className="pw-body" key={at} tabIndex={0}>
            <div className="pw-cols">
              {shown.map((s) => (
                <Card key={s.id} {...s} title={title} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
