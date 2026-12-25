"use client";
import { useEffect, useState } from "react";
import type { Home } from "@/lib/home";
import { shaped } from "@/lib/shape";

// The oval a light travels along, centred on 0,0.
const orbit = "M104 0A104 27 0 0 1 -104 0A104 27 0 0 1 104 0";

// Half of the ring. The far half is drawn behind the logo and the near half
// in front of it, so the light goes around the logo.
function Ring({ half }: { half: "far" | "near" }) {
  return (
    <g transform="translate(120 104) rotate(-13)">
      <g clipPath={`url(#ac-${half})`}>
        <path className="ac-track" d={orbit} />
        {["", " ac-second"].map((which) => (
          <g key={which} className={`ac-comet${which}`}>
            {/* pieces of the tail, longest and faintest first */}
            {[38, 26, 15, 6].map((long) => (
              <path
                key={long}
                d={orbit}
                pathLength={100}
                strokeDasharray={`${long} ${100 - long}`}
                style={{ "--long": `${long}px` } as React.CSSProperties}
              />
            ))}
            <g className="ac-head">
              <circle r="11" fill="url(#ac-glow)" />
              <path d="M0 -8Q1 -1 8 0Q1 1 0 8Q-1 1 -8 0Q-1 -1 0 -8Z" />
            </g>
          </g>
        ))}
      </g>
    </g>
  );
}

function Trophy() {
  return (
    <>
      <g fill="none" stroke="url(#ac-gold)" strokeWidth="8">
        <path d="M86 38C60 30 52 46 61 62C68 75 82 80 95 82" />
        <path d="M154 38C180 30 188 46 179 62C172 75 158 80 145 82" />
      </g>
      <path
        fill="url(#ac-gold)"
        d="M112 96H128L126 116C127 123 134 125 139 131H101C106 125 113 123 114 116Z"
      />
      <path
        fill="url(#ac-gold)"
        d="M82 26H158C158 66 149 97 120 102C91 97 82 66 82 26Z"
      />
      <path
        fill="#fff6cf"
        opacity="0.6"
        d="M90 34H100C100 60 104 82 113 95C97 86 90 62 90 34Z"
      />
      <path
        fill="#8f4a05"
        opacity="0.35"
        d="M150 34H158C156 68 148 95 122 102C142 86 149 64 150 34Z"
      />
      <ellipse cx="120" cy="26" rx="38" ry="7" fill="#ffe9a0" />
      <ellipse cx="120" cy="27" rx="32" ry="4.6" fill="#a85f0c" />
      <path
        fill="#fffbe6"
        d="M120 42L125 55L139 56L128 65L132 78L120 70L108 78L112 65L101 56L115 55Z"
      />
      <rect x="98" y="129" width="44" height="9" rx="3" fill="#ffdf83" />
      <rect x="89" y="137" width="62" height="13" rx="4" fill="url(#ac-gold)" />
    </>
  );
}

function Tassel({ to, long }: { to: [number, number]; long: number }) {
  const [x, y] = to;
  return (
    <>
      <path
        fill="none"
        stroke="#ffc94d"
        strokeWidth="3"
        d={`M120 56L${x} ${y}V${y + long}`}
      />
      <path fill="url(#ac-gold)" d={`M${x - 4} ${y + long}h8l4 24h-16Z`} />
      <circle cx={x} cy={y + long} r="5" fill="#ffe08a" />
    </>
  );
}

function Cap() {
  return (
    <>
      <path
        fill="url(#ac-navy-side)"
        d="M76 68V116C82 137 158 137 164 116V68L120 86Z"
      />
      <path
        fill="none"
        stroke="url(#ac-gold)"
        strokeWidth="4"
        d="M76 114C82 135 158 135 164 114"
      />
      <path fill="#141c52" d="M34 56V62L120 97L206 62V56L120 89Z" />
      <path
        fill="url(#ac-navy)"
        stroke="#93a6ff"
        strokeWidth="1.5"
        strokeLinejoin="round"
        d="M120 24L206 56L120 90L34 56Z"
      />
      <Tassel to={[72, 71]} long={20} />
      <Tassel to={[184, 65]} long={34} />
      <ellipse cx="120" cy="56" rx="8" ry="4.5" fill="#ffdc7a" />
    </>
  );
}

// A trophy or a graduation cap where the entry is one; its own emoji if not.
function Logo({ icon, title }: { icon: string; title: string }) {
  if (icon === "🏆") return <Trophy />;
  if (icon === "🎓" || /scholarship/i.test(title)) return <Cap />;
  return (
    <text x="120" y="118" textAnchor="middle" fontSize="92">
      {icon}
    </text>
  );
}

// Colours and cut-outs that every logo shares.
function Paints() {
  return (
    <svg className="ac-paints" aria-hidden="true">
      <defs>
        <linearGradient id="ac-gold" x1="0" x2="1" y1="0" y2="1">
          <stop stopColor="#ffe9a0" />
          <stop offset="0.45" stopColor="#ffbe3b" />
          <stop offset="1" stopColor="#c8740f" />
        </linearGradient>
        <linearGradient id="ac-navy" x1="0" x2="1" y1="0" y2="1">
          <stop stopColor="#6678e0" />
          <stop offset="0.55" stopColor="#3a48a8" />
          <stop offset="1" stopColor="#252f7c" />
        </linearGradient>
        <linearGradient id="ac-navy-side">
          <stop stopColor="#3b48a6" />
          <stop offset="0.5" stopColor="#27317c" />
          <stop offset="1" stopColor="#151c50" />
        </linearGradient>
        <radialGradient id="ac-glow">
          <stop stopColor="#ffd566" stopOpacity="0.95" />
          <stop offset="1" stopColor="#ffb02e" stopOpacity="0" />
        </radialGradient>
        <clipPath id="ac-far">
          <rect x="-130" y="-60" width="260" height="60" />
        </clipPath>
        <clipPath id="ac-near">
          <rect x="-130" y="0" width="260" height="60" />
        </clipPath>
      </defs>
    </svg>
  );
}

// Pointing at a logo, tapping it or tabbing to it shows its text. The text
// stays until another logo is chosen or an empty part of the page is clicked.
export default function Achievements({
  entries,
}: {
  entries: Home["achievements"];
}) {
  const [open, setOpen] = useState(-1);
  useEffect(() => {
    // a touch that scrolls the page ends in pointercancel, not pointerup
    const away = (e: PointerEvent) => {
      if (!(e.target as Element).closest?.(".ac-logo, .ac-open .ac-text"))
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
        {entries.map((a, i) => (
          <li
            key={i}
            className={open === i ? "ac-item ac-open" : "ac-item"}
            data-drag={`achievements:${i}`}
            {...shaped(a.shape)}
          >
            <button
              type="button"
              className="ac-logo"
              aria-label={a.title}
              aria-expanded={open === i}
              onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(i)}
              onFocus={(e) =>
                e.currentTarget.matches(":focus-visible") && setOpen(i)
              }
              onClick={() => setOpen(i)}
            >
              <svg viewBox="0 0 240 180" aria-hidden="true">
                <ellipse
                  className="ac-floor"
                  cx="120"
                  cy="146"
                  rx="84"
                  ry="22"
                  fill="url(#ac-glow)"
                />
                <Ring half="far" />
                <g className="ac-art">
                  <Logo icon={a.icon} title={a.title} />
                </g>
                <Ring half="near" />
              </svg>
            </button>
            <div className="ac-text">
              <h3>{a.title}</h3>
              <p>{a.detail}</p>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
