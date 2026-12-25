"use client";
import { useEffect, useState, type CSSProperties } from "react";
import type { Home } from "@/lib/home";
import { shaped } from "@/lib/shape";

// Both logos are traced from the owner's picture, enlarged eight times.
// The ring is an oval: its middle, its two half-widths and its tilt.
type Oval = { x: number; y: number; a: number; b: number; tilt: number };
const around = {
  trophy: { x: 473, y: 250, a: 396, b: 120, tilt: -16 },
  cap: { x: 468, y: 336, a: 407, b: 97, tilt: -18 },
};
const path = ({ a, b }: Oval) =>
  `M${a} 0A${a} ${b} 0 0 0 ${-a} 0A${a} ${b} 0 0 0 ${a} 0`;
const spark = "M0 -40Q3 -4 24 0Q3 4 0 40Q-3 4 -24 0Q-3 -4 0 -40Z";

// Half of the ring. The far half is drawn behind the logo and the near half
// in front of it, so the light goes around the logo.
function Ring({ oval, half }: { oval: Oval; half: "far" | "near" }) {
  const d = path(oval);
  return (
    <g transform={`translate(${oval.x} ${oval.y}) rotate(${oval.tilt})`}>
      <g clipPath={`url(#ac-${half})`}>
        <path className="ac-track ac-haze" d={d} />
        <path className="ac-track" d={d} />
        {["", " ac-second"].map((which) => (
          <g key={which} className={`ac-comet${which}`}>
            {/* pieces of the tail, longest and faintest first */}
            {[34, 22, 12, 5].map((long) => (
              <path
                key={long}
                d={d}
                pathLength={100}
                strokeDasharray={`${long} ${100 - long}`}
                style={{ "--long": `${long}px` } as CSSProperties}
              />
            ))}
            <g className="ac-spark" style={{ offsetPath: `path("${d}")` }}>
              <circle r="42" fill="url(#ac-glow)" />
              <path d={spark} transform={`rotate(${-oval.tilt}) scale(0.85)`} />
              <circle r="9" />
            </g>
          </g>
        ))}
      </g>
    </g>
  );
}

// Specks of gold dust: across, down and size.
function Dust({ at }: { at: [number, number, number][] }) {
  return at.map(([x, y, r], i) => (
    <circle
      key={i}
      className="ac-dust"
      cx={x}
      cy={y}
      r={r}
      style={{ animationDelay: `${-i * 0.7}s` }}
    />
  ));
}

function Trophy() {
  const handle =
    "M352 184C322 190 316 172 322 160C300 138 262 144 254 180C246 224 282 278 362 304C364 326 350 338 336 330";
  return (
    <>
      <circle cx="466" cy="300" r="330" fill="url(#ac-halo)" />
      <ellipse cx="462" cy="540" rx="260" ry="64" fill="url(#ac-fire)" />
      <ellipse cx="462" cy="542" rx="150" ry="26" fill="url(#ac-fire)" />
      <g fill="none" strokeLinecap="round">
        {["", "matrix(-1 0 0 1 934 0)"].map((flip) => (
          <g key={flip} transform={flip || undefined}>
            <path d={handle} stroke="#e88a12" strokeWidth="25" />
            <path d={handle} stroke="#ffc637" strokeWidth="18" />
            <path d={handle} stroke="#ffe58a" strokeWidth="5" opacity="0.9" />
          </g>
        ))}
      </g>
      {/* foot */}
      <path
        fill="url(#ac-gold)"
        d="M438 396H494C492 440 506 462 536 478Q560 484 560 500L576 538Q462 562 348 538L372 500Q374 484 398 478C426 462 440 440 438 396Z"
      />
      <path
        fill="#fff0a8"
        opacity="0.75"
        d="M452 410H470C470 446 462 466 440 482C450 456 454 436 452 410Z"
      />
      <path
        fill="none"
        stroke="#c96f08"
        strokeWidth="4"
        opacity="0.6"
        d="M396 481Q466 500 538 481M374 503Q466 526 559 503"
      />
      <path
        fill="none"
        stroke="#fff3b4"
        strokeWidth="9"
        strokeLinecap="round"
        d="M352 539Q462 560 572 539"
      />
      {/* bowl */}
      <path
        fill="url(#ac-bowl)"
        d="M328 118C330 220 348 372 440 384H494C586 372 604 220 608 118Z"
      />
      <path
        fill="none"
        stroke="#fff0a6"
        strokeWidth="6"
        opacity="0.8"
        d="M340 150C346 258 370 356 440 374M596 150C590 258 566 356 494 374"
      />
      <path
        fill="#e07d08"
        opacity="0.18"
        d="M556 142H594C588 250 566 352 500 372C546 320 556 240 556 142Z"
      />
      <ellipse cx="466" cy="394" rx="36" ry="13" fill="#ffd75c" />
      <ellipse cx="462" cy="391" rx="20" ry="5" fill="#fffbdc" />
      <ellipse cx="468" cy="118" rx="140" ry="24" fill="#fff0ac" />
      <ellipse cx="468" cy="119" rx="129" ry="17" fill="url(#ac-inside)" />
      <circle cx="462" cy="230" r="125" fill="url(#ac-white)" />
      <path
        fill="#fffdf0"
        d="M462 190L474 218L502 222L481 240L488 268L462 253L436 268L443 240L422 222L450 218Z"
      />
      {/* the short second trail beside the cup */}
      <path
        className="ac-trail"
        d="M560 442Q655 408 732 352"
        strokeDasharray="5 9"
      />
      <g transform="translate(732 352) scale(0.7)">
        <g className="ac-dust">
          <circle r="42" fill="url(#ac-glow)" />
          <path className="ac-star" d={spark} />
        </g>
      </g>
      <Dust
        at={[
          [190, 100, 9],
          [105, 192, 5],
          [238, 376, 6],
          [682, 470, 6],
          [645, 460, 4],
          [865, 345, 5],
        ]}
      />
    </>
  );
}

function Tassel({ x, y, end }: { x: number; y: number; end: number }) {
  const cord = `M466 246L${x} ${y}V${end}`;
  return (
    <>
      <g fill="none" strokeLinejoin="round">
        <path d={cord} stroke="#c97a12" strokeWidth="14" />
        <path d={cord} stroke="#ffc13d" strokeWidth="9" />
      </g>
      <path
        fill="url(#ac-gold)"
        d={`M${x - 12} ${end}Q${x} ${end - 12} ${x + 12} ${end}L${x + 26} ${end + 84}Q${x} ${end + 98} ${x - 26} ${end + 84}Z`}
      />
      <path
        fill="none"
        stroke="#a85c06"
        strokeWidth="3"
        opacity="0.55"
        d={`M${x - 14} ${end + 16}H${x + 14}M${x - 6} ${end + 24}L${x - 11} ${end + 84}M${x + 6} ${end + 24}L${x + 11} ${end + 84}`}
      />
    </>
  );
}

function Cap() {
  return (
    <>
      <ellipse cx="466" cy="540" rx="230" ry="44" fill="url(#ac-floor)" />
      <path
        fill="url(#ac-side)"
        d="M288 300V508Q380 540 468 552Q560 538 641 494V300Z"
      />
      <path
        fill="#0d1040"
        opacity="0.6"
        d="M288 310L468 384L641 310V352L468 412L288 344Z"
      />
      <g fill="none" strokeLinecap="round">
        <path
          d="M288 508Q380 544 468 551Q560 538 641 494"
          stroke="#c98a3a"
          strokeWidth="13"
        />
        <path
          d="M288 508Q380 544 468 551Q560 538 641 494"
          stroke="#ffdc9a"
          strokeWidth="6"
        />
      </g>
      <g strokeLinejoin="round" strokeWidth="12">
        <path
          fill="#2a2e80"
          stroke="#2a2e80"
          d="M166 270V280L468 376L760 272V262L468 358Z"
        />
        <path
          fill="url(#ac-board)"
          stroke="url(#ac-board)"
          d="M465 172L759 262L468 356L166 268Z"
        />
      </g>
      <path
        fill="none"
        stroke="#a9a6f5"
        strokeWidth="3"
        opacity="0.6"
        d="M162 272L468 363L763 266"
      />
      <Tassel x={264} y={297} end={452} />
      <Tassel x={661} y={290} end={388} />
      <ellipse cx="466" cy="244" rx="28" ry="17" fill="#e89a1c" />
      <ellipse cx="463" cy="239" rx="22" ry="11" fill="#ffd866" />
      <Dust
        at={[
          [266, 140, 6],
          [620, 154, 6],
          [752, 430, 7],
          [844, 396, 5],
          [148, 502, 5],
        ]}
      />
    </>
  );
}

// A trophy or a graduation cap where the entry is one; its own emoji if not.
function Logo({ icon, title }: { icon: string; title: string }) {
  const cup = icon === "🏆";
  const cap = icon === "🎓" || /scholarship/i.test(title);
  const oval = cup ? around.trophy : around.cap;
  return (
    <svg viewBox={cup ? "0 60 934 520" : "0 60 936 520"} aria-hidden="true">
      <Ring oval={oval} half="far" />
      <g className="ac-art">
        {cup ? (
          <Trophy />
        ) : cap ? (
          <Cap />
        ) : (
          <text x="468" y="480" textAnchor="middle" fontSize="340">
            {icon}
          </text>
        )}
      </g>
      <Ring oval={oval} half="near" />
    </svg>
  );
}

const stops = {
  bowl: ["#ffb52a", "#ffe06a", "#ffcf45", "#f0900f"],
  gold: ["#ffe07a", "#ffc23a", "#f2a01e", "#d97a0c"],
  inside: ["#ffb733", "#e98c12", "#f6a01d", "#ffc94a"],
  board: ["#8580dc", "#5653b8", "#3c4099", "#2f3384"],
  side: ["#6a63b4", "#17174c", "#262d7c", "#191952", "#514d9c"],
};
const glows = {
  glow: ["#fff0b0", "#ffb02e", 1],
  fire: ["#ffc04a", "#ff8a10", 0.95],
  floor: ["#ffb04a", "#ff9a30", 0.35],
  halo: ["#ffb94a", "#ff9a20", 0.28],
  white: ["#fffbd8", "#ffe58a", 0.8],
} as const;

// Colours and cut-outs that every logo shares.
function Paints() {
  return (
    <svg className="ac-paints" aria-hidden="true">
      <defs>
        {Object.entries(stops).map(([name, colours]) => (
          <linearGradient
            key={name}
            id={`ac-${name}`}
            x2="1"
            y2={name === "gold" ? 1 : name === "board" ? 0.8 : 0}
          >
            {colours.map((c, i) => (
              <stop key={i} offset={i / (colours.length - 1)} stopColor={c} />
            ))}
          </linearGradient>
        ))}
        {Object.entries(glows).map(([name, [from, to, strength]]) => (
          <radialGradient key={name} id={`ac-${name}`}>
            <stop stopColor={from} stopOpacity={strength} />
            <stop offset="0.4" stopColor={to} stopOpacity={strength * 0.4} />
            <stop offset="1" stopColor={to} stopOpacity="0" />
          </radialGradient>
        ))}
        {/* the ring is brightest at its two ends */}
        <linearGradient
          id="ac-ends"
          className="ac-ends"
          gradientUnits="userSpaceOnUse"
          x1="-400"
          x2="400"
        >
          <stop />
          <stop offset="0.3" stopOpacity="0.45" />
          <stop offset="0.65" stopOpacity="0.4" />
          <stop offset="1" />
        </linearGradient>
        <clipPath id="ac-far">
          <rect x="-470" y="-200" width="940" height="200" />
        </clipPath>
        <clipPath id="ac-near">
          <rect x="-470" y="0" width="940" height="200" />
        </clipPath>
      </defs>
    </svg>
  );
}

// "50% Academic Scholarship" as a bold line and a quiet one below it.
const split = (title: string) =>
  title.match(/^(.+?)\s+(project \S+|\S+)$/i)?.slice(1) ?? [title, ""];

// The name is always there. Pointing at a logo, tapping it or tabbing to it
// shows the details, which stay until another logo is chosen or an empty part
// of the page is clicked.
export default function Achievements({
  entries,
}: {
  entries: Home["achievements"];
}) {
  const [open, setOpen] = useState(-1);
  useEffect(() => {
    // a touch that scrolls the page ends in pointercancel, not pointerup
    const away = (e: PointerEvent) => {
      if (!(e.target as Element).closest?.(".ac-main, .ac-open .ac-more"))
        setOpen(-1);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(-1);
    };
    document.addEventListener("pointerup", away);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerup", away);
      document.removeEventListener("keydown", key);
    };
  }, []);
  return (
    <>
      <Paints />
      <ul className="ac-list">
        {entries.map((a, i) => {
          const [name, rest] = split(a.title);
          return (
            <li
              key={i}
              className={open === i ? "ac-item ac-open" : "ac-item"}
              data-drag={`achievements:${i}`}
              {...shaped(a.shape)}
            >
              <div
                className="ac-main"
                onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(i)}
                onClick={() => setOpen(i)}
              >
                <button
                  type="button"
                  className="ac-logo"
                  aria-label={`${a.title}: details`}
                  aria-expanded={open === i}
                  onFocus={(e) =>
                    e.currentTarget.matches(":focus-visible") && setOpen(i)
                  }
                >
                  <Logo icon={a.icon} title={a.title} />
                </button>
                <h3>
                  {name} <span>{rest}</span>
                </h3>
              </div>
              <p className="ac-more">{a.detail}</p>
            </li>
          );
        })}
      </ul>
    </>
  );
}
