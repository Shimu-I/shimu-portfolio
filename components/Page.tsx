"use client";
import type { PointerEvent, ReactNode } from "react";

type Props = {
  id: string;
  tag: string;
  title: ReactNode;
  intro: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
};

// Moves the soft light on each panel to follow the pointer.
function moveGlow(e: PointerEvent<HTMLDivElement>) {
  e.currentTarget.querySelectorAll<HTMLElement>(".ct-spot").forEach((spot) => {
    if (!spot.contains(e.target as Node)) return;
    const r = spot.getBoundingClientRect();
    spot.style.setProperty("--mx", e.clientX - r.left + "px");
    spot.style.setProperty("--my", e.clientY - r.top + "px");
  });
}

// The shared layout of every page: the heading, then the content.
export default function Page({
  id,
  tag,
  title,
  intro,
  actions,
  children,
}: Props) {
  const pageId = `page-${id}`;
  return (
    <div className="page active ct-page" id={pageId} onPointerMove={moveGlow}>
      <div className="ct">
        <div className="ct-hero">
          <div className="ct-hin">
            <div className="ct-tag">{tag}</div>
            <h1>{title}</h1>
            <p>{intro}</p>
            {actions && <div className="ct-actions">{actions}</div>}
          </div>
        </div>
        {children}
      </div>
    </div>
  );
}
