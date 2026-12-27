"use client";
import { useState, type CSSProperties, type PointerEvent } from "react";
import type { Home } from "@/lib/home";

type Channel = Home["channels"][number];

const link = (c: Channel) =>
  `https://www.youtube.com/@${encodeURIComponent(c.handle)}`;

// How far the pointer is from the middle, from -0.5 to 0.5, for the CSS.
function lean(e: PointerEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width - 0.5;
  const y = (e.clientY - r.top) / r.height - 0.5;
  e.currentTarget.style.setProperty("--x", x.toFixed(2));
  e.currentTarget.style.setProperty("--y", y.toFixed(2));
}
function rest(e: PointerEvent<HTMLElement>) {
  e.currentTarget.style.setProperty("--x", "0");
  e.currentTarget.style.setProperty("--y", "0");
}

function Picture({ src, name }: { src: string; name: string }) {
  const [missing, setMissing] = useState(false);
  if (missing || !src) return <b>{name.slice(0, 1)}</b>;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- small picture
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

// How many stars fit at once. More channels than this take turns, a page at a
// time, so a long list never piles up.
const PAGE = 8;

// Where each channel's star sits, in percent. The path runs left to right,
// then back again on the next row, so the lines read as one constellation.
const columns = (n: number) => Math.min(n, Math.ceil(Math.sqrt(n * 2)));
function places(n: number) {
  const cols = columns(n);
  const rows = Math.ceil(n / cols);
  return Array.from({ length: n }, (_, i) => {
    const row = Math.floor(i / cols);
    const col = row % 2 ? cols - 1 - (i % cols) : i % cols;
    return {
      x: ((col + 0.5) / cols) * 100,
      y: ((row + (col % 2 ? 0.5 : 0.18)) / rows) * 100,
    };
  });
}

// One channel in a video-like screen, beside all of them as a constellation.
// The screen tours the channels. Pointing at one previews it, clicking keeps
// it on the screen, and clicking it again starts the tour again.
export default function Channels({ channels }: { channels: Home["channels"] }) {
  const [picked, setPicked] = useState(0);
  const [kept, setKept] = useState<number | null>(null);
  const [clicks, setClicks] = useState(0);
  const at = picked % channels.length;
  const on = channels[at];
  const size = channels.length <= PAGE + 2 ? channels.length : PAGE;
  const page = Math.floor(at / size);
  const first = page * size;
  const stars = places(Math.min(size, channels.length - first));
  const rows = Math.ceil(size / columns(size));

  const step = (by: number) => {
    const next = (at + by + channels.length) % channels.length;
    setPicked(next);
    if (kept !== null) setKept(next);
  };
  const keep = (i: number) => {
    setPicked(i);
    setKept(kept === i ? null : i);
    setClicks(clicks + 1);
  };

  return (
    <div className="hm-yt" data-kept={kept !== null || undefined}>
      <div
        className="hm-card hm-screen"
        onPointerMove={lean}
        onPointerLeave={rest}
      >
        <a
          className="hm-video"
          key={`${at}-${clicks}`}
          href={link(on)}
          target="_blank"
          rel="noopener"
          aria-label={`Open ${on.name} on YouTube`}
        >
          <span className="hm-face">
            <Picture key={on.picture} src={on.picture} name={on.name} />
            <span className="hm-play" aria-hidden="true">
              ▶
            </span>
          </span>
          <h3>{on.name}</h3>
          <p>@{on.handle}</p>
        </a>
        {/* when this bar fills up, the next channel comes on */}
        <div className="hm-bar" aria-hidden="true">
          <i key={at} onAnimationEnd={() => step(1)} />
        </div>
        <div className="hm-controls">
          <button
            type="button"
            aria-label="Previous channel"
            onClick={() => step(-1)}
          >
            ‹
          </button>
          <a href={link(on)} target="_blank" rel="noopener">
            <span aria-hidden="true">▶</span> Watch on YouTube
          </a>
          <button
            type="button"
            aria-label="Next channel"
            onClick={() => step(1)}
          >
            ›
          </button>
        </div>
      </div>

      <div>
        <ul
          className="hm-channels"
          style={{ minHeight: rows * 200 + 40 }}
          onPointerLeave={() => kept !== null && setPicked(kept)}
        >
          <li className="hm-lines" aria-hidden="true">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none">
              {stars.slice(1).map((s, i) => (
                <line
                  key={i}
                  x1={stars[i].x}
                  y1={stars[i].y}
                  x2={s.x}
                  y2={s.y}
                  data-lit={
                    first + i === at || first + i + 1 === at || undefined
                  }
                />
              ))}
            </svg>
          </li>
          {channels.slice(first, first + size).map((c, n) => {
            const i = first + n;
            return (
              <li
                key={i}
                className="hm-star"
                style={{ left: `${stars[n].x}%`, top: `${stars[n].y}%` }}
                data-drag={`channels:${i}`}
              >
                <button
                  type="button"
                  aria-current={i === at || undefined}
                  aria-pressed={i === kept}
                  onPointerEnter={() => setPicked(i)}
                  onPointerMove={lean}
                  onPointerLeave={rest}
                  onFocus={() => setPicked(i)}
                  onClick={() => keep(i)}
                >
                  <span className="hm-face">
                    <Picture key={c.picture} src={c.picture} name={c.name} />
                    {i === at && clicks > 0 && (
                      <span
                        key={clicks}
                        className="hm-burst"
                        aria-hidden="true"
                      >
                        {[...Array(10)].map((_, n) => (
                          <i key={n} style={{ "--n": n } as CSSProperties} />
                        ))}
                      </span>
                    )}
                  </span>
                  <span className="hm-name">{c.name}</span>
                </button>
              </li>
            );
          })}
        </ul>
        {channels.length > size && (
          <div className="hm-pages">
            {Array.from(
              { length: Math.ceil(channels.length / size) },
              (_, n) => (
                <button
                  key={n}
                  type="button"
                  aria-label={`Channels, page ${n + 1}`}
                  aria-current={n === page || undefined}
                  onClick={() => {
                    setPicked(n * size);
                    setKept(null);
                  }}
                />
              ),
            )}
          </div>
        )}
        <p className="hm-hint">
          {/* home.css shows the one that fits a mouse or a finger */}
          <span className="hm-by-mouse">
            {kept === null
              ? "Point at a channel to preview it. Click to keep it on screen."
              : "Kept on screen. Click it again to restart the tour."}
          </span>
          <span className="hm-by-touch">
            {kept === null
              ? "Tap a channel to keep it on screen."
              : "Kept on screen. Tap it again to restart the tour."}
          </span>
        </p>
      </div>
    </div>
  );
}
