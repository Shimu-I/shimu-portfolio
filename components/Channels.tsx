"use client";
import { useState, type PointerEvent } from "react";
import type { Home } from "@/lib/home";

// The circle leans towards the pointer.
function lean(e: PointerEvent<HTMLAnchorElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width - 0.5;
  const y = (e.clientY - r.top) / r.height - 0.5;
  e.currentTarget.style.setProperty("--x", x.toFixed(2));
  e.currentTarget.style.setProperty("--y", y.toFixed(2));
}
function rest(e: PointerEvent<HTMLAnchorElement>) {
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
      ref={(img) => {
        if (img?.complete && !img.naturalWidth) setMissing(true);
      }}
      onError={() => setMissing(true)}
    />
  );
}

export default function Channels({ channels }: { channels: Home["channels"] }) {
  return (
    <ul className="hm-channels">
      {channels.map((c, i) => (
        <li
          key={i}
          style={{ animationDelay: `${-i * 0.7}s` }}
          data-drag={`channels:${i}`}
        >
          <a
            href={`https://www.youtube.com/@${encodeURIComponent(c.handle)}`}
            target="_blank"
            rel="noopener"
            onPointerMove={lean}
            onPointerLeave={rest}
          >
            <span className="hm-face">
              <Picture key={c.picture} src={c.picture} name={c.name} />
            </span>
            <span className="hm-name">{c.name}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
