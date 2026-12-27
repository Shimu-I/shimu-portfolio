"use client";
import { useEffect, useLayoutEffect } from "react";
import { onPhone } from "@/lib/pace";

// How long one page takes to become the next. globals.css uses the same time,
// and phone.css the shorter one: a phone answers no taps until it is over.
const LENGTH = 900;
const PHONE_LENGTH = 500;

// nothing gathers on the first page someone opens
let started = false;

// points spread over the words of the new page that are on screen
function targets(page: Element, count: number) {
  const boxes: DOMRect[] = [];
  const walk = document.createTreeWalker(page, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  while (walk.nextNode()) {
    if (!walk.currentNode.textContent?.trim()) continue;
    range.selectNodeContents(walk.currentNode);
    for (const b of Array.from(range.getClientRects()))
      if (b.width > 2 && b.bottom > 0 && b.top < innerHeight) boxes.push(b);
  }
  const total = boxes.reduce((sum, b) => sum + b.width * b.height, 0);
  if (!total) return [];
  return boxes.flatMap((b) =>
    Array.from(
      { length: Math.round((count * b.width * b.height) / total) },
      () => ({
        x: b.left + Math.random() * b.width,
        y: b.top + Math.random() * b.height,
      }),
    ),
  );
}

// Small blue particles that gather into the page being opened. They are drawn
// on a canvas of their own, which stays live while the pages change.
export default function Stardust() {
  useLayoutEffect(() => {
    if (
      !started ||
      !("startViewTransition" in document) ||
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.querySelector(".cms")
    )
      return;
    const canvas = document.createElement("canvas");
    canvas.className = "stardust";
    canvas.setAttribute("aria-hidden", "true");
    document.body.append(canvas);
    let frame = 0;

    // one frame on, the new page is in place and scrolled to the top
    frame = requestAnimationFrame(() => {
      const page = document.querySelector(".page-view");
      const g = canvas.getContext("2d");
      // going back in the browser swaps the page at once: nothing to gather
      const changing = document
        .getAnimations()
        .some((a) =>
          (a.effect as KeyframeEffect | null)?.pseudoElement?.startsWith(
            "::view-transition",
          ),
        );
      if (!page || !g || !changing) return canvas.remove();
      const scale = Math.min(devicePixelRatio, 2);
      canvas.width = innerWidth * scale;
      canvas.height = innerHeight * scale;
      g.scale(scale, scale);
      g.fillStyle =
        document.documentElement.dataset.theme === "light"
          ? "#2f5fd0"
          : "#8fc0ff";
      const phone = onPhone();
      const length = phone ? PHONE_LENGTH : LENGTH;
      const dots = targets(page, phone ? 350 : 900).map(({ x, y }) => {
        const angle = Math.random() * Math.PI * 2;
        const far = 40 + Math.random() * 170;
        return {
          x,
          y,
          fromX: x + Math.cos(angle) * far,
          fromY: y + Math.sin(angle) * far,
          late: Math.random() * 0.18,
          r: 0.6 + Math.random() * 1.3,
        };
      });
      const start = performance.now();
      const draw = (now: number) => {
        const p = Math.min(1, Math.max(0, (now - start) / length));
        g.clearRect(0, 0, innerWidth, innerHeight);
        g.globalAlpha = Math.min(1, p * 5, (1 - p) / 0.3);
        for (const d of dots) {
          const t =
            1 - (1 - Math.min(1, Math.max(0, (p - d.late) / 0.55))) ** 3;
          g.beginPath();
          g.arc(
            d.fromX + (d.x - d.fromX) * t,
            d.fromY + (d.y - d.fromY) * t,
            d.r,
            0,
            Math.PI * 2,
          );
          g.fill();
        }
        if (p < 1) frame = requestAnimationFrame(draw);
        else canvas.remove();
      };
      draw(start);
    });

    return () => {
      cancelAnimationFrame(frame);
      canvas.remove();
    };
  }, []);
  useEffect(() => {
    started = true;
  }, []);
  return null;
}
