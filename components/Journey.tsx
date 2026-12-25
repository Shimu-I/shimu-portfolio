"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { journeyIcons, type Home } from "@/lib/home";

// The trail is made of cubic curves in a 1000 by 170 box; the stops sit
// where the curves join.
type Point = [number, number];
type Curve = [Point, Point, Point, Point];

// The drawn trail for three stops.
const three: Curve[] = [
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

// Any other number of stops sits above the middle of its card, low and high
// in turn.
function curvesFor(n: number): Curve[] {
  if (n === 3) return three;
  const stops: Point[] = Array.from({ length: n }, (_, i) => [
    ((2 * i + 1) * 500) / n,
    i % 2 ? 55 : 115,
  ]);
  const points: Point[] = [[20, 100], ...stops, [980, 70]];
  return points.slice(1).map((to, i) => {
    const from = points[i];
    const half = (to[0] - from[0]) / 2;
    return [from, [from[0] + half, from[1]], [to[0] - half, to[1]], to];
  });
}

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
function trail(stops: number) {
  const curves = curvesFor(stops);
  const prints = curves.flatMap((curve, i) => {
    const ends = i === 0 || i === curves.length - 1;
    const count = ends ? 2 : Math.max(2, Math.round(12 / stops));
    return Array.from({ length: count }, (_, k) => {
      // leave room around the stop circles
      const t = 0.14 + (0.72 * (k + 0.5)) / count;
      const [x, y] = at(curve, t);
      const [nx, ny] = at(curve, t + 0.01);
      const angle = Math.atan2(ny - y, nx - x);
      const side = k % 2 ? 7 : -7;
      return {
        x: x - Math.sin(angle) * side,
        y: y + Math.cos(angle) * side,
        angle: (angle * 180) / Math.PI,
        right: side > 0,
        after: i,
      };
    });
  });
  const path = curves
    .map(([a, b, c, d], i) => `${i ? "" : `M${a}`}C${b} ${c} ${d}`)
    .join("");
  return { curves, prints, path };
}

// "Datheon – AI Systems Studio" as the name and a quieter line below it.
function Place({ text }: { text: string }) {
  const [name, ...rest] = text.split(" – ");
  return (
    <span className="jn-place">
      <strong>{name}</strong>
      {rest.length > 0 && <span>{rest.join(" – ")}</span>}
    </span>
  );
}

export default function Journey({ entries }: { entries: Home["experience"] }) {
  // Oldest first, so the walk goes forward in time from left to right.
  const stops = [...entries].reverse();
  const { curves, prints, path } = trail(stops.length);
  // how many footprints lie before each stop
  const before = stops.map((_, i) => prints.filter((p) => p.after <= i).length);
  const [active, setActive] = useState(stops.length - 1);
  // the open card: none until one is pointed at or clicked
  const [open, setOpen] = useState<number | null>(null);
  const [walked, setWalked] = useState(0);
  const [seen, setSeen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const target = seen ? before[active] : 0;

  // The walk starts when the whole trail is on screen, and starts over after
  // the visitor has scrolled away from it.
  useEffect(() => {
    const view = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio >= 0.9) setSeen(true);
        else if (!entry.isIntersecting) {
          setSeen(false);
          setWalked(0);
          setActive(stops.length - 1);
          setOpen(null);
        }
      },
      // not until it is clear of the bottom edge of the screen
      { threshold: [0, 0.9], rootMargin: "0px 0px -12% 0px" },
    );
    view.observe(ref.current!.firstElementChild!);
    return () => view.disconnect();
  }, []);

  // the open card closes on a click on an empty part of the page, or Escape
  useEffect(() => {
    // a touch that scrolls the page ends in pointercancel, not pointerup
    const away = (e: PointerEvent) => {
      if (!(e.target as Element).closest?.(".jn-card, .jn-stop, .jn-arrow"))
        setOpen(null);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
    };
    document.addEventListener("pointerup", away);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerup", away);
      document.removeEventListener("keydown", key);
    };
  }, []);

  // one footstep at a time, forwards or back, until the chosen stop
  useEffect(() => {
    if (walked === target) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const step = setTimeout(
      () => setWalked(still ? target : walked + Math.sign(target - walked)),
      still ? 0 : 280,
    );
    return () => clearTimeout(step);
  }, [walked, target]);

  const go = (i: number) => {
    const next = Math.max(0, Math.min(stops.length - 1, i));
    setSeen(true);
    setActive(next);
    setOpen(next);
  };
  const arrived = walked >= before[active];

  return (
    <div className="jn" ref={ref}>
      <div className="jn-trail">
        <svg viewBox="0 0 1000 170" aria-hidden="true">
          <path className="jn-path" d={path} />
          {prints.map((p, i) => (
            <g
              key={i}
              className={i < walked ? "jn-print jn-on" : "jn-print"}
              // drawn as a right foot pointing along x; the left is its mirror
              transform={`translate(${p.x} ${p.y}) rotate(${(p.angle + (p.right ? 7 : -7)).toFixed(2)}) scale(1.25 ${p.right ? 1.25 : -1.25})`}
            >
              {/* heel, arch and ball in one sole, then the toes, big one inside */}
              <path d="M-11-4.200C-16-4.200-16 4.800-11 4.800C-7 5-3 5.400 1 6.400C6 7.600 9.600 5.200 9.600 1C9.800-4 8-7 4-6.800C0-6.600-1-1.600-5-2C-7-2.400-8-4.200-11-4.200Z" />
              <ellipse cx="13.800" cy="-4.600" rx="3.100" ry="2.400" />
              <circle cx="14.200" cy="-.400" r="1.600" />
              <circle cx="13.200" cy="2.700" r="1.450" />
              <circle cx="11.600" cy="5.400" r="1.300" />
              <circle cx="9.400" cy="7.600" r="1.150" />
            </g>
          ))}
        </svg>
        {stops.map((s, i) => {
          const [x, y] = curves[i][3];
          return (
            <button
              key={i}
              type="button"
              className="jn-stop"
              style={{ left: `${x / 10}%`, top: `${(y / 170) * 100}%` }}
              aria-pressed={i === active && arrived}
              aria-label={`${s.role}, ${s.place}`}
              onClick={() => go(i)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={journeyIcons[s.icon as keyof typeof journeyIcons]} />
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
      <ul
        className="jn-cards"
        style={{ "--jn-n": stops.length } as CSSProperties}
      >
        {stops.map((s, i) => (
          <li key={i}>
            <button
              type="button"
              className="hm-card jn-card"
              aria-expanded={i === open}
              onPointerEnter={(e) => e.pointerType === "mouse" && go(i)}
              onClick={() => go(i)}
            >
              <span className="jn-top">
                <small>{s.when}</small>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </span>
              <b>{s.role}</b>
              <Place text={s.place} />
              {i === open && <em>{s.detail}</em>}
            </button>
          </li>
        ))}
      </ul>
      <div className="jn-dots" aria-hidden="true">
        {stops.map((s, i) => (
          <i key={i} className={i === active ? "jn-on" : ""} />
        ))}
      </div>
    </div>
  );
}
