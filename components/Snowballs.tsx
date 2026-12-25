"use client";
import { useEffect, useRef, useState } from "react";
import {
  clearSnow,
  drop,
  freshSnow,
  heapSnow,
  lift,
  lump,
  maxRadius,
  maxStack,
  restingHeights,
  snowAgain,
  snowHeight,
  snowPath,
  topple,
  type Ball,
  type Stack,
} from "@/lib/snowballs";

type Crumb = { x: number; y: number; r: number; dx: number; fall: number };
type Point = { x: number; y: number };
type View = {
  dragging: boolean;
  width: number;
  snow: number[];
  stacks: Stack[];
  held: Ball | null;
  crumbs: Crumb[];
  gaze: Point;
};

// how far a snowman turns to what it looks at, -1 to 1
const turn = (d: number) => Math.max(-1, Math.min(1, d / 90));

// Twigs for arms, on the ball under the head.
function Arms({ r }: { r: number }) {
  return (
    <g
      className="snowman-part"
      fill="none"
      stroke="#b48d6f"
      strokeWidth="1.700"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {[-1, 1].map((side) => (
        <path
          key={side}
          transform={`scale(${side} 1) translate(${r * 0.85} -1)`}
          d="M0 0c3 0 4.500-2 6-4.500M6-4.500l-.3-3.500M6-4.500l3-2"
        />
      ))}
    </g>
  );
}

// Eyes and a carrot. The face turns to the pointer.
function Face({ ball, gaze }: { ball: Ball; gaze: Point }) {
  const x = turn(gaze.x - ball.x);
  const y = turn(ball.y - gaze.y);
  return (
    <g className="snowman-part" transform={`scale(${ball.r / 13})`}>
      <g transform={`translate(${x * 4} ${y * 1.5})`}>
        <g className="snowman-eyes" fill="#2b2f3a">
          <circle cx="-3.8" cy="-3.5" r="1.6" />
          <circle cx="3.8" cy="-3.5" r="1.6" />
        </g>
        <path
          d={`M${x * 1.5} .8l${x * 7.5 || 0.01} ${y * 2.5}`}
          stroke="#e2704a"
          strokeWidth="3.200"
          strokeLinecap="round"
        />
      </g>
    </g>
  );
}

// Only a snowman of three gets one.
function Scarf({ r }: { r: number }) {
  return (
    <g
      className="snowman-part"
      transform={`translate(0 ${r * 0.78}) scale(${r / 13})`}
    >
      <path d="M3 1l5.500-.8 2.500 11-5 1z" fill="#c95a3a" />
      <path
        d="M-10.500-2.800c6 2.300 15 2.300 21 0l.8 4.300c-6.500 2.600-16 2.600-22.600 0z"
        fill="#e2704a"
      />
    </g>
  );
}

function Snowball({ ball }: { ball: Ball }) {
  return (
    <>
      <g transform={`rotate(${ball.angle}) scale(${ball.r})`}>
        <path d={lump(ball.id)} fill="#eef3fa" />
      </g>
      <circle r={ball.r * 0.97} fill="url(#snowball)" />
      {/* easier to take hold of with a finger */}
      <circle r={ball.r + 4} fill="transparent" />
    </>
  );
}

// Snow that can be played with. Moving through it rolls a snowball, with or
// without pressing. A click picks a ball up and the next click puts it down;
// dragging works too. Two or three on top of each other make a snowman;
// a fourth makes it fall apart and melt into the snow. A very quick swipe only brushes the snow away; it snows back
// slowly.
export default function Snowballs() {
  const ref = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<View>(() => ({
    dragging: false,
    width: 0,
    snow: freshSnow(),
    stacks: [],
    held: null,
    crumbs: [],
    gaze: { x: 0, y: 0 },
  }));

  useEffect(() => {
    const box = ref.current!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const snow = freshSnow();
    let width = box.clientWidth;
    let stacks: Stack[] = [];
    let crumbs: Crumb[] = [];
    let held: Ball | null = null;
    let loose = false; // the held ball is only pushed by a passing mouse
    let rested = 0; // timer that leaves a pushed ball where the mouse stops
    let pressed: Point | null = null; // where a ball was taken hold of
    let released = false; // let go, but still catching up with the pointer
    let pointer = 0; // the finger or mouse that holds the ball
    let target: Point = { x: 0, y: 0 };
    let gaze: Point = { x: 0, y: 0 };
    let passed: (Point & { at: number }) | null = null; // where the mouse last was
    let owed = 0; // snow taken since the last crumb
    let frame = 0;
    let lastId = 0;

    const ground = (x: number) => snowHeight(snow, x, width);
    const show = () =>
      setView({
        dragging: !!held && !loose,
        width,
        snow: [...snow],
        stacks: stacks.map((s) => s.map((b) => ({ ...b }))),
        held: held && { ...held },
        crumbs: crumbs.map((c) => ({ ...c })),
        gaze: { ...gaze },
      });

    const crumble = (x: number, y: number, way: number) => {
      if (still || crumbs.length > 30) return;
      crumbs.push({
        x: x + (Math.random() - 0.5) * 8,
        y,
        r: 0.8 + Math.random() * 1.4,
        dx: way * Math.random() * 1.5 + (Math.random() - 0.5),
        fall: -1 - Math.random() * 1.8,
      });
    };
    // takes snow away, and lets some of it fly off
    const take = (from: number, to: number, reach: number) => {
      const got = clearSnow(
        snow,
        Math.min(from, to) - reach,
        Math.max(from, to) + reach,
        width,
      );
      owed += got;
      while (owed > 180) {
        owed -= 180;
        crumble(from + Math.random() * (to - from), 8, Math.sign(to - from));
      }
      return got;
    };

    // the held ball follows the pointer: through the snow, or in the air
    const follow = (b: Ball) => {
      const pull = still ? 1 : 0.35;
      const x = b.x + (target.x - b.x) * pull;
      const dx = x - b.x;
      if (target.y < ground(x) + b.r * 0.8) {
        // it grows by the snow it picks up; a full-grown ball rolls on top
        if (b.r < maxRadius) {
          const got = take(b.x, x, b.r * 0.6);
          b.r = Math.min(maxRadius, Math.sqrt(b.r ** 2 + got * 0.13));
        }
        b.angle += (dx / b.r) * 57.3;
        const y = ground(x) - 2 + b.r;
        b.y += (y - b.y) * (still ? 1 : 0.5);
      } else b.y += (target.y - b.y) * pull;
      b.x = x;
      return Math.hypot(target.x - b.x, dx) > 0.5;
    };
    const letGo = (b: Ball) => {
      held = null;
      released = loose = false;
      clearTimeout(rested);
      // too little snow for a ball: it falls apart
      if (b.r < 5) for (let i = 0; i < 4; i++) crumble(b.x, b.y, 0);
      else stacks = drop(stacks, b, width);
    };

    // moves everything one step; says whether anything is still moving
    const step = () => {
      let busy = false;
      if (held) {
        busy = follow(held);
        if (released && !busy) letGo(held);
        busy = true;
      }
      let falling: Stack | undefined;
      for (const stack of stacks) {
        const [first] = stack;
        if (first.to !== undefined) {
          const dx = (first.to - first.x) * (still ? 1 : 0.09);
          first.x += dx;
          first.angle += (dx / first.r) * 57.3;
          if (Math.abs(first.to - first.x) < 0.3) first.to = undefined;
          busy = true;
        } else if (first.melting && first.fall < 1) {
          // it sinks in, and the snow around it rises
          const r = still ? 0 : first.r - 0.22;
          heapSnow(snow, first.x, (first.r ** 2 - r ** 2) * 1.2, width);
          first.r = r;
          first.y = ground(first.x) - 3 + r * 0.8;
          busy = true;
          continue;
        }
        restingHeights(stack, ground(stack[0].x)).forEach((rest, i) => {
          const b = stack[i];
          if (b.squash > 0.02) {
            b.squash *= 0.85;
            busy = true;
          } else b.squash = 0;
          if (still || (b.y <= rest && b.fall >= 0)) {
            if (!still && b.fall > 1.5) {
              // everything under it gives way a little too
              for (const under of stack.slice(0, i + 1)) under.squash = 1;
              busy = true;
            }
            // tumbling balls bounce
            b.fall = b.to !== undefined && b.fall > 2 ? -b.fall * 0.4 : 0;
            b.y = rest;
            if (i === maxStack) falling = stack;
            return;
          }
          b.fall += 0.5;
          b.y = Math.max(rest, b.y - b.fall);
          busy = true;
        });
      }
      if (stacks.some((s) => s[0].r < 1.5))
        stacks = stacks.filter((s) => s[0].r >= 1.5);
      if (falling) {
        for (const b of falling)
          for (let i = 0; i < 3; i++) crumble(b.x, b.y, i - 1);
        stacks = topple(stacks, falling, width);
        busy = true;
      }
      crumbs = crumbs.filter((c) => {
        c.fall += 0.18;
        c.x += c.dx;
        c.y -= c.fall;
        return c.fall < 0 || c.y > ground(c.x);
      });
      if (crumbs.length) busy = true;
      if (stacks.some((s) => s.length > 1)) {
        const to = held ?? target;
        const dx = to.x - gaze.x;
        const dy = to.y - gaze.y;
        gaze.x += dx * (still ? 1 : 0.15);
        gaze.y += dy * (still ? 1 : 0.15);
        if (Math.hypot(dx, dy) > 1) busy = true;
      } else gaze = { ...target };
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

    const place = (e: PointerEvent): Point => {
      const area = box.getBoundingClientRect();
      const x = Math.min(width, Math.max(0, e.clientX - area.left));
      return { x, y: Math.min(area.height - 10, area.bottom - e.clientY) };
    };
    const make = (x: number, r: number): Ball => ({
      id: ++lastId,
      x,
      y: 6,
      r,
      fall: 0,
      angle: 0,
      squash: 0,
    });
    const start = (x: number) => {
      held = make(x, 4);
    };
    const down = (e: PointerEvent) => {
      if (e.button || released) return;
      if (held) {
        e.preventDefault();
        if (!loose) return; // the click that puts a carried ball down
        // pressing while a ball is pushed along takes hold of it
        clearTimeout(rested);
        loose = false;
        pointer = e.pointerId;
        pressed = place(e);
        target = { x: held.x, y: held.y + 12 };
        run();
        return;
      }
      const at = e.target as Element;
      const id = Number(at.closest("[data-ball]")?.getAttribute("data-ball"));
      const found = stacks.flat().find((b) => b.id === id);
      if (!found && !at.closest(".footer-snow-ground")) return;
      e.preventDefault(); // no text selection while dragging
      pointer = e.pointerId;
      target = place(e);
      if (found) {
        held = { ...found, fall: 0, squash: 0 };
        held.to = held.melting = undefined;
        stacks = lift(stacks, id);
        pressed = target;
        target = { x: held.x, y: held.y + 12 }; // it comes up a little
      } else start(target.x);
      run();
    };
    // a finger on the snow or a ball must not scroll the page
    const touch = (e: TouchEvent) => {
      if ((e.target as Element).closest("[data-ball], .footer-snow-ground"))
        e.preventDefault();
    };
    const leave = () => {
      released = true;
      run();
    };
    // the mouse passes through the footer without a button pressed
    const pass = (e: PointerEvent, now: Point) => {
      const last = passed;
      passed = { ...now, at: e.timeStamp };
      if (held) {
        // out of the snow: the ball stays behind
        if (now.y < 0 || now.y > held.y + held.r + 4) return leave();
        clearTimeout(rested);
        rested = window.setTimeout(leave, 500);
        const x = Math.min(width - held.r, Math.max(held.r, now.x));
        target = { x, y: 0 };
        return run();
      }
      target = now;
      const inSnow = now.y >= 0 && now.y < ground(now.x);
      if (inSnow && !(e.target as Element).closest?.("[data-ball]")) {
        const from = last && last.y < 24 ? last.x : now.x;
        const speed =
          Math.abs(now.x - from) / Math.max(1, e.timeStamp - (last?.at ?? 0));
        if (speed > 3) take(from, now.x, 3);
        else if (ground(now.x) > 6) {
          loose = true;
          start(now.x);
          rested = window.setTimeout(leave, 500);
        }
        run();
      }
    };
    const move = (e: PointerEvent) => {
      if (held && !loose) {
        if (e.pointerId !== pointer || released) return;
        target = place(e);
        target.x = Math.min(width - held.r, Math.max(held.r, target.x));
        run();
        return;
      }
      if (!width || box.getBoundingClientRect().top > innerHeight) {
        passed = null;
        return;
      }
      if (e.pointerType !== "mouse") return;
      if (!released) pass(e, place(e));
      if (stacks.some((s) => s.length > 1)) run();
    };
    const up = (e: PointerEvent) => {
      if (!held || loose || e.pointerId !== pointer || released) return;
      // a click on a ball, not a drag: it stays with the mouse until the next
      const now = place(e);
      const click =
        pressed && Math.hypot(now.x - pressed.x, now.y - pressed.y) < 4;
      pressed = null;
      if (click && e.type === "pointerup" && e.pointerType === "mouse") return;
      // a plain click on the snow scoops up the snow around it
      if (held.r < 5) {
        const got = take(held.x, held.x, 16);
        held.r = Math.sqrt(held.r ** 2 + got * 0.13);
      }
      released = true;
      passed = null;
      run();
    };

    const resized = new ResizeObserver(() => {
      const now = box.clientWidth;
      if (!now) return;
      // every visit starts with one small snowman
      if (!width || !lastId)
        stacks = [[make(now * 0.42, 11.5), make(now * 0.42, 9.5)]];
      else for (const b of stacks.flat()) b.x *= now / width;
      width = now;
      run();
    });
    resized.observe(box);
    const snowing = setInterval(() => {
      if (document.hidden || held || !width) return;
      if (snowAgain(snow, stacks, 0.2, width)) run();
    }, 500);
    box.addEventListener("pointerdown", down);
    box.addEventListener("touchstart", touch, { passive: false });
    addEventListener("pointermove", move);
    addEventListener("pointerup", up);
    addEventListener("pointercancel", up);
    return () => {
      cancelAnimationFrame(frame);
      clearInterval(snowing);
      clearTimeout(rested);
      resized.disconnect();
      box.removeEventListener("pointerdown", down);
      box.removeEventListener("touchstart", touch);
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);
      removeEventListener("pointercancel", up);
    };
  }, []);

  const { snow, stacks, held, crumbs, gaze, dragging } = view;
  const width = view.width || 1200;
  return (
    <div
      ref={ref}
      className={dragging ? "footer-balls holding" : "footer-balls"}
      aria-hidden="true"
    >
      <div className="footer-snow-ground" />
      <svg className="footer-balls-art">
        <defs>
          <radialGradient id="snowball" cx="0.38" cy="0.3" r="0.85">
            <stop offset="0.5" stopColor="#f6f9fd" />
            <stop offset="1" stopColor="#cdd9ea" />
          </radialGradient>
        </defs>
        {[...stacks, ...(held ? [[held]] : [])].map((stack) => (
          <g key={stack[0].id} data-stack={stack.length}>
            {stack.map((b, i) => (
              <g
                key={b.id}
                data-ball={b.id}
                style={{
                  transform: `translate(${b.x}px, ${-b.y}px) scale(${1 + b.squash * 0.1}, ${1 - b.squash * 0.1})`,
                }}
              >
                {stack.length > 1 && i === stack.length - 2 && <Arms r={b.r} />}
                <Snowball ball={b} />
                {stack.length > 1 && i === stack.length - 1 && (
                  <>
                    {stack.length === 3 && <Scarf r={b.r} />}
                    <Face ball={b} gaze={gaze} />
                  </>
                )}
              </g>
            ))}
          </g>
        ))}
        <g fill="#f3f7fc">
          {crumbs.map((c, i) => (
            <circle key={i} cx={c.x} cy={-c.y} r={c.r} />
          ))}
        </g>
      </svg>
      <svg
        className="footer-drift"
        viewBox={`0 0 ${width} 20`}
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient
            id="drift"
            gradientUnits="userSpaceOnUse"
            x2="0"
            y2="20"
          >
            <stop offset="0.3" stopColor="#f5f8fc" />
            <stop offset="1" stopColor="#d3deed" />
          </linearGradient>
          <pattern
            id="grain"
            width="67"
            height="20"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M4 9v2M9 14v1M13 11v2M19 16v2M22 9v1M27 13v2M33 10v1M36 17v1M41 12v2M46 15v1M50 9v2M54 14v2M59 11v1M63 16v2"
              stroke="#b4c3da"
              strokeWidth="1"
              strokeLinecap="round"
              opacity="0.6"
            />
          </pattern>
        </defs>
        <path d={snowPath(snow, width)} fill="url(#drift)" />
        <path d={snowPath(snow, width)} fill="url(#grain)" />
      </svg>
    </div>
  );
}
