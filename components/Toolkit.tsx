"use client";
/* eslint-disable @next/next/no-img-element -- local logos */
import { useState, type CSSProperties } from "react";
import { tools } from "@/lib/content";
import { logo } from "@/lib/logo";

// The tab name and one line of description for each group.
const about: Record<string, [string, string]> = {
  "Programming Languages": ["Languages", "Core languages I write in."],
  "Machine Learning & Data Science": [
    "ML & Data Science",
    "Data analysis, modeling and insights.",
  ],
  "Deep Learning & Computer Vision": [
    "DL & CV",
    "Deep learning and computer vision.",
  ],
  "LLM & NLP": ["LLM & NLP", "Language models, RAG and documents."],
  "Backend & Databases": ["Backend", "Backend frameworks and databases."],
  "Tools & Platforms": ["Development", "Build, test and collaborate."],
  "Web Technologies": ["Web", "Technologies for the web."],
  "Design Tools": ["Design", "Design and prototyping."],
  "Operating Systems": ["OS", "Systems I work on."],
  "AI Productivity Tools": ["Productivity", "AI tools that speed up my work."],
};

// Shown first; the tabs above open everything else.
const favourite = "Favourites";
const favourites = ["Python", "Claude", "PyTorch", "scikit-learn", "GitHub"];
const colours = [
  "#4d9bff",
  "#2fd3c0",
  "#ff8a5c",
  "#b48cff",
  "#4fd67a",
  "#ffc24d",
  "#ff6fae",
  "#57c8ff",
  "#a5d64c",
  "#ff7b7b",
];

const total = tools.reduce((n, [, names]) => n + names.length, 0);

export default function Toolkit() {
  const [tab, setTab] = useState(favourite);
  const [query, setQuery] = useState("");
  const find = query.trim().toLowerCase();
  // a search looks through every tool, not only the favourites
  const groups: [string, string[]][] =
    tab === favourite && !find ? [[favourite, favourites]] : tools;
  const rows = groups
    .map(([group, names], i) => ({
      group,
      number: String(i + 1).padStart(2, "0"),
      colour: colours[i % colours.length],
      names: names.filter((n) => n.toLowerCase().includes(find)),
    }))
    .filter(
      (r) =>
        r.names.length &&
        (tab === "All" || tab === favourite || tab === r.group),
    );

  return (
    <>
      <div className="tk-head">
        <p className="tk-count">
          <b>{Math.floor(total / 10) * 10}+</b> Technologies
        </p>
      </div>
      <div className="tk-bar">
        <div className="tk-tabs" role="group" aria-label="Tool group">
          {[favourite, "All", ...tools.map(([group]) => group)].map((g) => (
            <button
              key={g}
              type="button"
              aria-pressed={g === tab}
              onClick={() => setTab(g)}
            >
              {g === "All" ? "All Tools" : (about[g]?.[0] ?? g)}
            </button>
          ))}
        </div>
        <input
          type="search"
          className="tk-search"
          placeholder="Search tools..."
          aria-label="Search tools"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      <div className="tk-grid">
        {rows.map((r) => (
          <div
            key={r.group}
            className={r.group === favourite ? "tk-row tk-fav" : "tk-row"}
            style={{ "--tk-base": r.colour } as CSSProperties}
          >
            <span className="tk-num" aria-hidden="true">
              {r.group === favourite ? "★" : `${r.number}.`}
            </span>
            <div className="tk-name">
              <h3>{r.group}</h3>
              <p>{about[r.group]?.[1] ?? "The ones I reach for most."}</p>
            </div>
            <ul className="tk-logos">
              {r.names.map((name) => (
                <li key={name}>
                  <span>
                    <img src={logo(name)} alt="" loading="lazy" />
                  </span>
                  {name}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      {rows.length === 0 && <p>No tool matches that search.</p>}
    </>
  );
}
