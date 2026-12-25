"use client";
import { useEffect, useRef, useState } from "react";
import {
  drop,
  driftPath,
  lift,
  maxRadius,
  restingHeights,
  snowHeight,
  type Ball,
  type Stack,
} from "@/lib/snowballs";

type View = { width: number; stacks: Stack[]; held: Ball | null };

// Twigs for arms, on the ball under the head.
function Arms({ r }: { r: number }) {
  return (
    <g
      className="snowman-part"
      fill="none"
      stroke="#b48d6f"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {[-1, 1].map((side) => (
        <path
          key={side}
          transform={`scale(${side} 1) translate(${r * 0.85} -2)`}
          d="M0 0l7-6M4.500 -3.800l.5-4.700M4.500-3.800l4.500 .3"
        />
      ))}
    </g>
  );
}

function Face({ r }: { r: number }) {
  return (
    <g className="snowman-part" transform={`scale(${r / 13})`}>
      <circle cx="-3" cy="-3" r="1.700" fill="#1d2233" />
      <circle cx="6" cy="-3" r="1.700" fill="#1d2233" />
      <path
        d="M1 .5c3.500-.6 8 .2 12 2-4 1.500-8.500 1.800-12 1.200-1.800-.3-1.800-3 0-3.200z"
        fill="#e8794f"
      />
    </g>
  );
}

function Snowball({ ball }: { ball: Ball }) {
  const { r } = ball;
  return (
    <>
      <circle r={r} fill="url(#snowball)" />
      {/* faint dents, so that it is seen to roll */}
      <g
        transform={`rotate(${ball.angle}) scale(${r / 13})`}
        fill="#b9c8de"
        opacity="0.55"
      >
        <circle cx="-6" cy="-4" r="1.200" />
        <circle cx="5" cy="-7" r="0.900" />
        <circle cx="7" cy="5" r="1.300" />
        <circle cx="-3" cy="8" r="1" />
      </g>
      {/* easier to take hold of with a finger */}
      <circle r={r + 5} fill="transparent" />
    </>
  );
}

// Snow that can be played with. Press it and move along to roll a snowball,
// then put balls on top of each other: two or three make a snowman.
export default function Snowballs() {
  const ref = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<View>({ width: 0, stacks: [], held: null });

  useEffect(() => {
    const box = ref.current!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = box.clientWidth;
    let stacks: Stack[] = [];
    let held: Ball | null = null;
    let pointer = 0; // the finger or mouse that holds the ball
    let moved = 0;
    let frame = 0;
    let lastId = 0;

    const make = (x: number, r: number): Ball => ({
      id: ++lastId,
      x,
      y: snowHeight(x / width) - 3 + r,
      r,
      grow: r,
      fall: 0,
      angle: 0,
    });
    const show = () =>
      setView({
        width,
        stacks: stacks.map((s) => s.map((b) => ({ ...b }))),
        held: held && { ...held },
      });

    // moves everything one step; says whether anything is still moving
    const step = () => {
      let busy = false;
      for (const stack of stacks) {
        for (const b of stack) {
          if (Math.abs(b.grow - b.r) > 0.1) {
            b.r += (b.grow - b.r) * 0.2;
            busy = true;
          } else b.r = b.grow;
        }
        restingHeights(stack, width).forEach((rest, i) => {
          const b = stack[i];
          if (still || (b.y <= rest && b.fall >= 0)) {
            // a small bounce after a real fall
            b.fall = !still && b.fall > 2 ? -b.fall * 0.3 : 0;
            b.y = rest;
            if (b.fall) busy = true;
            return;
          }
          b.fall += 0.5;
          b.y = Math.max(rest, b.y - b.fall);
          busy = true;
        });
      }
      return busy;
    };
    const loop = () => {
      const busy = step();
      show();
      frame = busy ? requestAnimationFrame(loop) : 0;
    };
    const run = () => {
      if (!frame) frame = requestAnimationFrame(loop);
    };

    const down = (e: PointerEvent) => {
      if (held || e.button) return;
      const target = e.target as Element;
      const id = Number(
        target.closest("[data-ball]")?.getAttribute("data-ball"),
      );
      const found = stacks.flat().find((b) => b.id === id);
      if (!found && !target.closest(".footer-snow-ground")) return;
      e.preventDefault(); // no text selection while dragging
      moved = 0;
      pointer = e.pointerId;
      if (found) {
        held = { ...found, fall: 0 };
        stacks = lift(stacks, id);
      } else held = make(e.clientX - box.getBoundingClientRect().left, 5);
      run();
    };
    // a finger on the snow or a ball must not scroll the page
    const touch = (e: TouchEvent) => {
      if ((e.target as Element).closest("[data-ball], .footer-snow-ground"))
        e.preventDefault();
    };
    const move = (e: PointerEvent) => {
      if (!held || e.pointerId !== pointer) return;
      const area = box.getBoundingClientRect();
      const x = Math.min(
        width - held.r,
        Math.max(held.r, e.clientX - area.left),
      );
      const ground = snowHeight(x / width) - 3 + held.r;
      const y = Math.min(area.height - held.r, area.bottom - e.clientY);
      const dx = x - held.x;
      moved += Math.abs(dx) + Math.abs(e.movementY);
      if (y <= ground + 6) {
        // rolling through the snow makes it bigger
        held.r = held.grow = Math.max(
          held.r,
          Math.min(maxRadius, held.r + Math.abs(dx) * 0.06),
        );
        held.angle += (dx / held.r) * 57.3;
        held.y = snowHeight(x / width) - 3 + held.r;
      } else held.y = y;
      held.x = x;
      run();
    };
    const up = (e: PointerEvent) => {
      if (!held || e.pointerId !== pointer) return;
      // a plain click on the snow gives a ready ball
      if (moved < 4 && held.r < 8) held.grow = 8 + Math.random() * 4;
      stacks = drop(stacks, held, width);
      held = null;
      run();
    };

    const resized = new ResizeObserver(() => {
      const now = box.clientWidth;
      if (!now) return;
      if (!width || !stacks.length) {
        width = now;
        // three loose balls to start with
        stacks = [
          [make(now * 0.42, 13)],
          [make(now * 0.42 + 48, 10)],
          [make(now * 0.42 + 86, 8)],
        ];
      } else if (now !== width) {
        for (const b of stacks.flat()) b.x *= now / width;
        width = now;
      }
      run();
    });
    resized.observe(box);
    box.addEventListener("pointerdown", down);
    box.addEventListener("touchstart", touch, { passive: false });
    addEventListener("pointermove", move);
    addEventListener("pointerup", up);
    addEventListener("pointercancel", up);
    return () => {
      cancelAnimationFrame(frame);
      resized.disconnect();
      box.removeEventListener("pointerdown", down);
      box.removeEventListener("touchstart", touch);
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);
      removeEventListener("pointercancel", up);
    };
  }, []);

  const { stacks, held } = view;
  return (
    <div
      ref={ref}
      className={held ? "footer-balls holding" : "footer-balls"}
      aria-hidden="true"
    >
      <div
        className="footer-snow-ground"
        title="Roll a snowball, then stack 2 or 3 into a snowman"
      />
      <svg className="footer-balls-art">
        <defs>
          <radialGradient id="snowball" cx="0.4" cy="0.3" r="0.8">
            <stop offset="0.45" stopColor="#f7f9fc" />
            <stop offset="1" stopColor="#c3d0e4" />
          </radialGradient>
        </defs>
        {[...stacks, ...(held ? [[held]] : [])].map((stack) => (
          <g key={stack[0].id} data-stack={stack.length}>
            {stack.map((b, i) => (
              <g
                key={b.id}
                data-ball={b.id}
                style={{ transform: `translate(${b.x}px, ${-b.y}px)` }}
              >
                {stack.length > 1 && i === stack.length - 2 && <Arms r={b.r} />}
                <Snowball ball={b} />
                {stack.length > 1 && i === stack.length - 1 && <Face r={b.r} />}
              </g>
            ))}
          </g>
        ))}
      </svg>
      <svg
        className="footer-drift"
        viewBox="0 0 100 20"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="drift" x2="0" y2="1">
            <stop offset="0.3" stopColor="#f5f8fc" />
            <stop offset="1" stopColor="#cbd8ea" />
          </linearGradient>
        </defs>
        <path d={driftPath} fill="url(#drift)" />
      </svg>
    </div>
  );
}
