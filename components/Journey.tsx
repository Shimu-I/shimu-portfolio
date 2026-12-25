"use client";
import { useEffect, useRef, useState } from "react";
import { experience } from "@/lib/content";

// Oldest first, so the walk goes forward in time from left to right.
const stops = [...experience].reverse();

const icons: Record<string, string> = {
  "Private Tutor": "M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5M22 9v6",
  "Machine Learning Intern": "M8 6l-6 6 6 6M16 6l6 6-6 6M14 4l-4 16",
  "Machine Learning & Data Science Intern": "M3 20h18M6 20v-7M12 20V4M18 20V9",
};

// The trail is made of cubic curves in a 1000 by 170 box; the stops sit
// where the curves join.
type Point = [number, number];
const curves: [Point, Point, Point, Point][] = [
  [
    [20, 100],
    [70, 115],
    [120, 122],
    [167, 115],
  ],
  [
    [167, 115],
    [280, 100],
    [380, 50],
    [500, 55],
  ],
  [
    [500, 55],
    [620, 60],
    [720, 120],
    [833, 115],
  ],
  [
    [833, 115],
    [890, 110],
    [940, 85],
    [980, 70],
  ],
];

function at([a, b, c, d]: [Point, Point, Point, Point], t: number): Point {
  const u = 1 - t;
  return [0, 1].map(
    (i) =>
      u ** 3 * a[i] +
      3 * u * u * t * b[i] +
      3 * u * t * t * c[i] +
      t ** 3 * d[i],
  ) as Point;
}

// Footprints along the trail, left and right foot in turn.
const counts = [3, 6, 6, 3];
const prints = curves.flatMap((curve, i) =>
  Array.from({ length: counts[i] }, (_, k) => {
    // leave room around the stop circles
    const t = 0.14 + (0.72 * (k + 0.5)) / counts[i];
    const [x, y] = at(curve, t);
    const [nx, ny] = at(curve, t + 0.01);
    const angle = Math.atan2(ny - y, nx - x);
    const side = k % 2 ? 6 : -6;
    return {
      x: x - Math.sin(angle) * side,
      y: y + Math.cos(angle) * side,
      angle: (angle * 180) / Math.PI,
      after: i,
    };
  }),
);
// how many footprints lie before each stop
const before = stops.map((_, i) => prints.filter((p) => p.after <= i).length);
const path = curves
  .map(([a, b, c, d], i) => `${i ? "" : `M${a}`}C${b} ${c} ${d}`)
  .join("");

export default function Journey() {
  const [active, setActive] = useState(stops.length - 1);
  const [walked, setWalked] = useState(0);
  const [seen, setSeen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const target = seen ? before[active] : 0;

  useEffect(() => {
    const view = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setSeen(true);
        view.disconnect();
      },
      { threshold: 0.4 },
    );
    view.observe(ref.current!);
    return () => view.disconnect();
  }, []);

  // one footstep at a time, forwards or back, until the chosen stop
  useEffect(() => {
    if (walked === target) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const step = setTimeout(
      () => setWalked(still ? target : walked + Math.sign(target - walked)),
      still ? 0 : 140,
    );
    return () => clearTimeout(step);
  }, [walked, target]);

  const go = (i: number) => {
    setSeen(true);
    setActive(Math.max(0, Math.min(stops.length - 1, i)));
  };

  return (
    <div className="jn" ref={ref}>
      <div className="jn-trail">
        <svg viewBox="0 0 1000 170" aria-hidden="true">
          <path className="jn-path" d={path} />
          {prints.map((p, i) => (
            <g
              key={i}
              className={i < walked ? "jn-print jn-on" : "jn-print"}
              transform={`translate(${p.x} ${p.y}) rotate(${p.angle})`}
            >
              <ellipse cx="-3" rx="7" ry="4.6" />
              <ellipse cx="6.5" rx="3.4" ry="3.6" />
              <circle cx="11" cy="-3" r="1.2" />
              <circle cx="12.4" r="1.2" />
              <circle cx="11" cy="3" r="1.2" />
            </g>
          ))}
        </svg>
        {stops.map((s, i) => {
          const [x, y] = curves[i][3];
          return (
            <button
              key={s.place}
              type="button"
              className="jn-stop"
              style={{ left: `${x / 10}%`, top: `${(y / 170) * 100}%` }}
              aria-pressed={i === active}
              aria-label={`${s.role}, ${s.place}`}
              onClick={() => go(i)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={icons[s.role]} />
              </svg>
            </button>
          );
        })}
      </div>
      <button
        type="button"
        className="jn-arrow jn-prev"
        aria-label="Previous entry"
        disabled={active === 0}
        onClick={() => go(active - 1)}
      >
        ‹
      </button>
      <button
        type="button"
        className="jn-arrow jn-next"
        aria-label="Next entry"
        disabled={active === stops.length - 1}
        onClick={() => go(active + 1)}
      >
        ›
      </button>
      <ul className="jn-cards">
        {stops.map((s, i) => (
          <li key={s.place}>
            <button
              type="button"
              className="hm-card jn-card"
              aria-pressed={i === active}
              onClick={() => go(i)}
            >
              <small>{s.when}</small>
              <b>{s.role}</b>
              <span>{s.place}</span>
              {i === active && <em>{s.detail}</em>}
            </button>
          </li>
        ))}
      </ul>
      <div className="jn-dots" aria-hidden="true">
        {stops.map((s, i) => (
          <i key={s.place} className={i === active ? "jn-on" : ""} />
        ))}
      </div>
      <p className="jn-hint">Select an entry to read more</p>
    </div>
  );
}
