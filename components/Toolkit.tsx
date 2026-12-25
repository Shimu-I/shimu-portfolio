"use client";
/* eslint-disable @next/next/no-img-element -- local logos */
import { useState } from "react";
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

const total = tools.reduce((n, [, names]) => n + names.length, 0);

export default function Toolkit() {
  const [tab, setTab] = useState("All");
  const [query, setQuery] = useState("");
  const find = query.trim().toLowerCase();
  const rows = tools
    .map(([group, names], i) => ({
      group,
      number: String(i + 1).padStart(2, "0"),
      names: names.filter((n) => n.toLowerCase().includes(find)),
    }))
    .filter((r) => r.names.length && (tab === "All" || tab === r.group));

  return (
    <>
      <div className="tk-head">
        <p>
          Technologies, frameworks and tools I have explored through learning
          and building.
        </p>
        <p className="tk-count">
          <b>{Math.floor(total / 10) * 10}+</b> Technologies
        </p>
      </div>
      <div className="tk-bar">
        <div className="tk-tabs" role="group" aria-label="Tool group">
          {["All", ...tools.map(([group]) => group)].map((g) => (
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
          <div key={r.group} className="tk-row">
            <span className="tk-num" aria-hidden="true">
              {r.number}.
            </span>
            <div className="tk-name">
              <h3>{r.group}</h3>
              <p>{about[r.group]?.[1]}</p>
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
