"use client";
/* eslint-disable @next/next/no-img-element -- local artwork */
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { blocks, type Project, type Section } from "@/lib/projects";
import { sampleFacts, sampleText } from "@/lib/sample-project";
import GitHub from "./GitHub";

const icons: Record<string, string> = {
  tech_stack: "M12 3 3 8l9 5 9-5zM3 12l9 5 9-5M3 16l9 5 9-5",
  problem: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7.5v5.5M12 16.2v.3",
  solution: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8 12.3l2.8 2.8L16 9.5",
  features:
    "M12 3l2.7 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17.2l-5.6 3.1 1.2-6.3L3 9.6l6.3-.8z",
  limitations: "M12 4 2.5 20h19zM12 10v4.5M12 17.2v.3",
  future_work: "M4 12h15M13 6l6 6-6 6",
  outcome: "M4 20V11M10 20V4M16 20v-7M21 20H3",
  extra1: "M5 21V4M5 4h13l-3 4.5L18 13H5",
  extra2:
    "M9 18h6M10 21h4M8.5 15c-1.6-1.2-2.5-3-2.5-5a6 6 0 0 1 12 0c0 2-.9 3.8-2.5 5z",
  status: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8 12.3l2.8 2.8L16 9.5",
  timeline: "M4 6h16v14H4zM4 10.5h16M8 3.5V7M16 3.5V7M8 14h2M14 14h2M8 17h2",
  other: "M6 3h9l4 4v14H6zM9 12h7M9 16h7",
  out: "M14 4h6v6M20 4l-9 9M17 13.5V20H4V7h6.5",
};

function Icon({ d }: { d: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}

const Sample = () => <small className="pw-sample">Sample</small>;

function Card({ id, name, text, title }: Section & { title: string }) {
  // an empty section shows dummy text for now
  const shown = text || sampleText(title, id);
  return (
    <section data-column={id}>
      <h3>
        {id !== "summary" && <Icon d={icons[id] ?? icons.other} />}
        {name}
      </h3>
      {shown !== text && <Sample />}
      {!shown && <p className="pw-soon">Coming soon.</p>}
      {blocks(shown).map((b, i) =>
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
  );
}

// The "Read More" window: the project at the top, then its sections as tabs.
export default function ProjectWindow({
  project,
  number,
  icon,
  onClose,
  section,
}: {
  // the section to show, while it is being typed in the admin
  section?: number;
  project: Project;
  number: string;
  // the drawing beside the kind of project
  icon: string;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(section ?? 0);
  const [typed, setTyped] = useState(section);
  if (section !== typed) {
    setTyped(section);
    if (section !== undefined) setCurrent(section);
  }
  const { title, label, code, more, image, sections } = project;
  const shade = useRef<HTMLDivElement>(null);

  // Escape closes it, and the page behind stays still.
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    const key = (e: KeyboardEvent) => e.key === "Escape" && close.current();
    const page = document.documentElement;
    // The window sits under the tabs, so the menu bar, the heading and the
    // tabs stay in sight around it. The page goes back afterwards.
    const was = window.scrollY;
    window.scrollTo({ top: 0, behavior: "instant" });
    const place = () => {
      const box = shade.current!;
      const tabs = document.querySelector(".pj-tabs");
      const heading = document.querySelector("h1");
      window.scrollTo({ top: 0, behavior: "instant" });
      const top = box.getBoundingClientRect().top;
      let below = tabs ? tabs.getBoundingClientRect().bottom + 10 : top + 12;
      let room = window.innerHeight - below - 12;
      // a short screen: move the page up, as far as the heading allows
      if (room < 440 && heading) {
        const spare = heading.getBoundingClientRect().top - top - 8;
        const up = Math.max(0, Math.min(spare, 440 - room));
        window.scrollTo({ top: up, behavior: "instant" });
        below -= up;
        room += up;
      }
      // a phone, or a very low screen, gives the window the whole height
      const fits = window.innerWidth > 720 && room >= 330;
      if (!fits) window.scrollTo({ top: 0, behavior: "instant" });
      box.style.setProperty("--pw-head", `${fits ? below - top : 12}px`);
      // the words only grow when the window has the height for them
      const high = fits ? room : window.innerHeight - top - 24;
      const u = Math.min(window.innerWidth / 1370, high / 548, 1.35);
      box.style.setProperty("--u", `${Math.max(1, u)}px`);
    };
    place();
    page.style.overflow = "hidden";
    window.addEventListener("keydown", key);
    window.addEventListener("resize", place);
    // not while typing in the editor beside a preview
    if (window.parent === window) dialog.current!.focus();
    return () => {
      page.style.overflow = "";
      window.removeEventListener("keydown", key);
      window.removeEventListener("resize", place);
      before?.focus({ preventScroll: true });
      window.scrollTo({ top: was, behavior: "instant" });
    };
  }, []);

  useEffect(() => {
    const row = menu.current!;
    const tab = row.children[current] as HTMLElement | undefined;
    if (!tab) return;
    const left = tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2;
    row.scrollTo({ left, behavior: "smooth" });
  }, [current]);

  const choose = (i: number) => {
    setCurrent(i);
    // from further down, go back to where the section starts
    const box = scroller.current!;
    const start = menu.current!.offsetTop;
    if (box.scrollTop > start) box.scrollTop = start;
  };

  const github = /(^|\/\/|\.)github\.com\//.test(code);
  // the last word of the title is blue, as in the page headings
  const cut = title.lastIndexOf(" ") + 1;
  const facts = project.facts
    .map((f) => {
      const sample = sampleFacts[f.id] ?? "";
      return { ...f, value: f.text || sample, sample: !f.text && !!sample };
    })
    .filter((f) => f.value);
  // a section may just have been removed in the editor
  const at = Math.min(current, sections.length - 1);

  return createPortal(
    <div
      ref={shade}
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
        <header className="pw-head">
          <span className="pw-num" aria-hidden="true">
            {number}
          </span>
          <p className="pw-kind">
            <Icon d={icon} />
            {label}
          </p>
          <div className="pw-actions">
            {code && (
              <a
                href={code}
                target="_blank"
                rel="noopener"
                data-track="project"
                data-label={title}
              >
                {github && <GitHub />}
                {project.codeText || (github ? "View on GitHub" : "View Code")}
                <Icon d={icons.out} />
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
          </div>
          <button
            type="button"
            className="pw-close"
            aria-label="Close"
            onClick={onClose}
          >
            <Icon d="M5 5l14 14M19 5L5 19" />
          </button>
        </header>
        <div className="pw-scroll" ref={scroller}>
          <div className="pw-top">
            <div className="pw-name">
              <h2 id="pw-title">
                {title.slice(0, cut)}
                {cut ? <em>{title.slice(cut)}</em> : title}
              </h2>
              <p>{project.subtitle}</p>
              <dl>
                {facts.map(({ id, name, value, sample }) => (
                  <div key={id} data-fact={id}>
                    <Icon d={icons[id] ?? icons.other} />
                    <dt>{name}</dt>
                    <dd>
                      {value} {sample && <Sample />}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
            <img className="pw-photo" src={image} alt="" />
          </div>
          <div
            className="pw-menu"
            role="group"
            aria-label="Contents"
            ref={menu}
          >
            {sections.map((s, i) => (
              <button
                key={s.id}
                type="button"
                aria-pressed={i === at}
                onClick={() => choose(i)}
              >
                <span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                {s.name}
              </button>
            ))}
          </div>
          {/* a new one for each tab, so it starts at the top */}
          <div className="pw-body" key={at} tabIndex={0}>
            {/* one section at a time: the chosen tab's */}
            <Card {...sections[at]} title={title} />
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
