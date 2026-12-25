"use client";
/* eslint-disable @next/next/no-img-element -- local logos */
import { useState, type CSSProperties } from "react";
import { commas, type Home } from "@/lib/home";
import { logo } from "@/lib/logo";

// Shown first; the tabs above open everything else.
const favourite = "Favourites";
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

// A tool without a picture shows its first letter.
function Logo({ src, name }: { src: string; name: string }) {
  const [missing, setMissing] = useState(false);
  if (missing) return <b>{name.slice(0, 1)}</b>;
  return (
    <img
      src={src}
      alt=""
      loading="lazy"
      ref={(img) => {
        if (img?.complete && !img.naturalWidth) setMissing(true);
      }}
      onError={() => setMissing(true)}
    />
  );
}

export default function Toolkit({ home }: { home: Home }) {
  const tools: [string, string[]][] = home.tools.map((t) => [
    t.group,
    commas(t.names),
  ]);
  const about = new Map(home.tools.map((t) => [t.group, t]));
  const favourites = commas(home.favourites);
  const own = new Map(home.logos.map((l) => [l.name.toLowerCase(), l.picture]));
  const total = tools.reduce((n, [, names]) => n + names.length, 0);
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
          <b>{total < 10 ? total : `${Math.floor(total / 10) * 10}+`}</b>{" "}
          Technologies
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
              {g === "All" ? "All Tools" : about.get(g)?.tab || g}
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
              <p>{about.get(r.group)?.about ?? "The ones I reach for most."}</p>
            </div>
            <ul className="tk-logos">
              {r.names.map((name) => (
                <li key={name}>
                  <span>
                    <Logo
                      key={own.get(name.toLowerCase()) || logo(name)}
                      src={own.get(name.toLowerCase()) || logo(name)}
                      name={name}
                    />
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
