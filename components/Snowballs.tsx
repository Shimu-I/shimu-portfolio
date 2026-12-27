"use client";
import { useEffect, useRef, useState } from "react";
import {
  boxHeight,
  clearSnow,
  drop,
  footing,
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
  wait,
  type Ball,
  type Stack,
} from "@/lib/snowballs";

type Crumb = { x: number; y: number; r: number; dx: number; fall: number };
type Point = { x: number; y: number };
type View = {
  width: number;
  snow: number[];
  stacks: Stack[];
  held: Ball | null;
  crumbs: Crumb[];
  gaze: Point;
};

// what can be pressed: the balls and the snow
const playable = "[data-ball], .footer-snow-ground";

// how far a snowman turns to what it looks at, -1 to 1
const turn = (d: number) => Math.max(-1, Math.min(1, d / 90));

// Twigs for arms, on the ball under the head.
function Arms({ r }: { r: number }) {
  return (
    <g
      className="snowman-part"
      transform={`scale(${Math.max(1, r / 13)})`}
      fill="none"
      stroke="#b48d6f"
      strokeWidth="1.700"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {[-1, 1].map((side) => (
        <path
          key={side}
          transform={`scale(${side} 1) translate(${Math.min(r, 13) * 0.85} -1)`}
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
      <circle className="ball-reach" r={ball.r + 4} fill="transparent" />
    </>
  );
}

// Snow that can be played with. The mouse sweeps it away in passing, and it
// snows back slowly. Pressing and moving along rolls a snowball. A click picks
// a ball up and the next click puts it down; dragging works too, and a finger
// can do the same with taps. Two or three
// on top of each other make a snowman; a fourth makes it fall apart and melt
// into the snow, and so does a ball that is left alone for ten seconds.
export default function Snowballs() {
  const ref = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<View>(() => ({
    // low snow, until it is known where the footer's text is
    width: 0,
    snow: freshSnow(1200, [{ left: 0, right: 1200, bottom: 30 }]),
    stacks: [],
    held: null,
    crumbs: [],
    gaze: { x: 0, y: 0 },
  }));

  useEffect(() => {
    const box = ref.current!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let full: number[] = []; // the snow as it lies untouched
    let snow: number[] = [];
    let width = 0;
    let stacks: Stack[] = [];
    let crumbs: Crumb[] = [];
    let held: Ball | null = null;
    let pressed: Point | null = null; // where a ball was taken hold of, on screen
    let strayed = false; // a finger has moved since
    let released = false; // let go, but still catching up with the pointer
    let pointer = 0; // the finger or mouse that holds the ball
    let finger = false; // it is a finger
    let carried = false; // the held ball was picked up, not rolled just now
    let target: Point = { x: 0, y: 0 };
    let gaze: Point = { x: 0, y: 0 };
    let passed: Point | null = null; // where the mouse last was
    let owed = 0; // snow taken since the last crumb
    let frame = 0;
    let lastId = 0;

    const ground = (x: number) => snowHeight(snow, x, width);
    const show = () =>
      setView({
        width,
        snow: [...snow],
        stacks: stacks.map((s) => s.map((b) => ({ ...b }))),
        held: held && { ...held },
        crumbs: crumbs.map((c) => ({ ...c })),
        gaze: { ...gaze },
      });

    const crumble = (x: number, y: number, way: number, force = 1) => {
      if (still || crumbs.length > 110) return;
      crumbs.push({
        x: x + (Math.random() - 0.5) * 8,
        y,
        r: 0.8 + Math.random() ** 2 * (0.8 + force),
        dx: (way * Math.random() * 1.5 + (Math.random() - 0.5)) * force,
        fall: (-1 - Math.random() * 1.8) * force,
      });
    };
    // takes snow away, and lets some of it fly off: a crumb for every so many
    // square px of it
    const take = (
      from: number,
      to: number,
      reach: number,
      every = 180,
      force = 1,
      keep = 0,
    ) => {
      const deep = ground(to);
      const got = clearSnow(
        snow,
        full,
        Math.min(from, to) - reach,
        Math.max(from, to) + reach,
        width,
        keep,
      );
      owed += got;
      while (owed > every) {
        owed -= every;
        const x = from + Math.random() * (to - from);
        crumble(
          x,
          4 + Math.random() * Math.max(8, deep),
          Math.sign(to - from),
          force,
        );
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
          // a little sticks to it even where the snow is gone
          const more = got * 0.06 + Math.abs(dx) * 0.4;
          b.r = Math.min(maxRadius, Math.sqrt(b.r ** 2 + more));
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
      released = false;
      // too little snow for a ball: it falls apart
      if (b.r < 5) for (let i = 0; i < 4; i++) crumble(b.x, b.y, 0);
      else stacks = drop(stacks, b, width, finger && carried);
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
          const r = still ? 0 : first.r * 0.985 - 0.15;
          heapSnow(snow, full, first.x, (first.r ** 2 - r ** 2) * 1.2, width);
          first.r = r;
          first.y = ground(first.x) - 3 + r * 0.8;
          busy = true;
          continue;
        }
        const foot = footing(stack, ground(first.x));
        restingHeights(stack, foot).forEach((rest, i) => {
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
      let y = area.bottom - e.clientY;
      // a ball in the air is carried above the finger, which would hide it
      if (finger && held && carried && y > ground(x) + held.r * 0.8 + 6)
        y += held.r + 14;
      return { x, y: Math.min(area.height - 10, y) };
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
    const down = (e: PointerEvent) => {
      if (e.button || released) return;
      if (held) {
        e.preventDefault();
        // the click that puts a carried ball down; a finger was not there yet
        if (finger) {
          pointer = e.pointerId;
          box.setPointerCapture(pointer);
          target = place(e);
          run();
        }
        return;
      }
      if (!(e.target as Element).closest(playable)) return;
      finger = e.pointerType === "touch";
      const at = place(e);
      // the snow is drawn over the foot of a ball, so look where it is
      const reach = finger ? 14 : 4;
      const away = (b: Ball) => Math.hypot(b.x - at.x, b.y - at.y) - b.r;
      const found = stacks
        .flat()
        .filter((b) => away(b) < reach)
        .sort((a, b) => away(a) - away(b))[0];
      e.preventDefault(); // no text selection while dragging
      pointer = e.pointerId;
      carried = !!found;
      // the touched ball is drawn anew when it is lifted, and some phones send
      // nothing more to what is gone
      if (finger) box.setPointerCapture(pointer);
      target = at;
      if (found) {
        held = { ...found, fall: 0, squash: 0 };
        held.to = held.melting = held.foot = held.alone = undefined;
        stacks = lift(stacks, found.id);
        pressed = { x: e.clientX, y: e.clientY };
        strayed = false;
        // it comes up a little, and out from under a finger
        target = { x: held.x, y: held.y + (finger ? 30 : 12) };
      } else held = make(target.x, 4);
      run();
    };
    // a touch outside the footer puts a carried ball down
    const outside = (e: PointerEvent) => {
      if (!held || !finger || box.contains(e.target as Node)) return;
      released = true;
      run();
    };
    // a finger on the snow or a ball must not scroll the page
    const touch = (e: TouchEvent) => {
      if (held || (e.target as Element).closest(playable)) e.preventDefault();
    };
    const moved = (e: PointerEvent) => {
      const far = Math.hypot(e.clientX - pressed!.x, e.clientY - pressed!.y);
      return finger ? (strayed ||= far >= 10) : far >= 4;
    };
    const move = (e: PointerEvent) => {
      if (held) {
        if (e.pointerId !== pointer || released) return;
        // a finger trembles: it is a tap until it really moves
        if (finger && pressed && !moved(e)) return;
        target = place(e);
        // all of the ball stays inside the footer
        target.x = Math.min(width - held.r, Math.max(held.r, target.x));
        target.y = Math.min(box.clientHeight - held.r - 2, target.y);
        run();
        return;
      }
      if (!width || box.getBoundingClientRect().top > innerHeight) {
        passed = null;
        return;
      }
      if (e.pointerType !== "mouse") return;
      const now = place(e);
      // from where it was, also when that was just above the snow
      const from =
        passed && passed.y < ground(passed.x) + 16 ? passed.x : now.x;
      const inSnow = now.y >= 0 && now.y < ground(now.x);
      // it only brushes the top off; most of the pile stays
      if (inSnow && take(from, now.x, 3, 45, 1.3, 0.6)) run();
      passed = target = now;
      if (stacks.some((s) => s.length > 1)) run();
    };
    const up = (e: PointerEvent) => {
      if (!held || e.pointerId !== pointer || released) return;
      // a click on a ball, not a drag: it stays with the mouse until the next
      const click = pressed && !moved(e);
      pressed = null;
      if (click && e.type === "pointerup") return;
      released = true;
      passed = null;
      run();
    };

    const resized = new ResizeObserver(() => {
      const now = box.clientWidth;
      if (!now) return;
      if (now !== width) {
        const area = box.getBoundingClientRect();
        const inFooter = box.parentElement!.querySelectorAll(
          ".container :is(p, a, h5)",
        );
        full = freshSnow(
          now,
          Array.from(inFooter, (el) => {
            const { left, right, bottom } = el.getBoundingClientRect();
            return {
              left: left - area.left,
              right: right - area.left,
              bottom: area.bottom - bottom,
            };
          }),
        );
        snow = [...full];
      }
      // every visit starts with one small snowman, on the right
      if (!width || !lastId) {
        const first = make(now * 0.75, 11.5);
        first.foot = 0; // his foot is in the snow
        stacks = [[first, make(first.x, 9.5)]];
      } else for (const b of stacks.flat()) b.x *= now / width;
      width = now;
      run();
    });
    resized.observe(box);
    const snowing = setInterval(() => {
      if (document.hidden || held || !width) return;
      const melts = wait(stacks, 0.2);
      if (snowAgain(snow, full, 0.35) || melts) run();
    }, 200);
    box.addEventListener("pointerdown", down);
    box.addEventListener("touchstart", touch, { passive: false });
    addEventListener("pointerdown", outside);
    addEventListener("pointermove", move);
    addEventListener("pointerup", up);
    addEventListener("pointercancel", up);
    return () => {
      cancelAnimationFrame(frame);
      clearInterval(snowing);
      resized.disconnect();
      box.removeEventListener("pointerdown", down);
      box.removeEventListener("touchstart", touch);
      removeEventListener("pointerdown", outside);
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);
      removeEventListener("pointercancel", up);
    };
  }, []);

  const { snow, stacks, held, crumbs, gaze } = view;
  const width = view.width || 1200;
  return (
    <div
      ref={ref}
      className={held ? "footer-balls holding" : "footer-balls"}
      aria-hidden="true"
    >
      <div className="footer-snow-ground footer-snow-floor" />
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
        <g className="footer-crumbs">
          {crumbs.map((c, i) => (
            <path
              key={i}
              d="M-1-.6L.2-1 1.100.1.5 1-.7.7z"
              fill={i % 3 ? "#e6effb" : "#b5cdec"}
              transform={`translate(${c.x} ${-c.y}) rotate(${c.x * 9}) scale(${c.r * 1.2})`}
            />
          ))}
        </g>
      </svg>
      <svg
        className="footer-drift"
        viewBox={`0 0 ${width} ${boxHeight}`}
        preserveAspectRatio="none"
      >
        <defs>
          {/* patches of white and pale blue, leaning a little */}
          <linearGradient
            id="drift"
            gradientUnits="userSpaceOnUse"
            x2={width}
            gradientTransform="skewX(-35)"
          >
            <stop offset="0" stopColor="#f5fafd" />
            <stop offset="0.16" stopColor="#f3f8fd" />
            <stop offset="0.24" stopColor="#eff3fe" />
            <stop offset="0.42" stopColor="#f2f6ff" />
            <stop offset="0.45" stopColor="#d3e4f7" />
            <stop offset="0.55" stopColor="#d8e7f8" />
            <stop offset="0.66" stopColor="#eef4fe" />
            <stop offset="0.82" stopColor="#f1f5fe" />
            <stop offset="0.85" stopColor="#d0e2f6" />
            <stop offset="0.96" stopColor="#d7e6f8" />
            <stop offset="1" stopColor="#eaf2fd" />
          </linearGradient>
          <pattern
            id="grain"
            width="138"
            height="50"
            patternUnits="userSpaceOnUse"
          >
            <g fill="none" strokeWidth="1" strokeLinecap="round">
              <path
                d="M64 18l1 1M118 1l2 2M12 26l-1 2M52 33l2 2M58 9l-1 1M19 41l-1 2M53 35l-1 1M29 11l2 1M105 43l2 1M47 3l-1 1M8 18l2 1M4 21l-1 2M2 36l1 1M46 42l1 2M125 24l2 2M125 20l2 1M87 5l1 1M128 34l-1 1M37 32l1 2M37 47l-1 1M118 20l1 1M84 3l0 2M71 27l-1 1M16 42l0 1M29 10l-1 1M109 16l2 1M30 21l0 1M42 14l-1 1M52 27l2 1M48 37l-1 1M88 5l2 2M51 41l0 1M91 9l0 1M8 46l1 1M129 46l1 1M8 22l2 1M84 45l0 1M20 27l1 1M102 15l-1 1M58 8l2 2M121 9l0 2M120 24l-1 1M38 7l-1 1M106 11l-1 1M25 22l2 1M24 23l0 2M10 31l2 2M43 25l-1 2M78 45l-1 2M31 7l-1 2M67 4l-1 2M82 18l2 1M51 45l2 1M6 28l-1 2M56 28l-1 1M6 36l-1 1M5 30l2 1M96 4l-1 1M2 45l1 1M134 39l-1 1M92 22l1 1M132 6l-1 1M11 31l-1 1M15 2l1 1M119 5l-1 1M104 32l-1 1M35 29l-1 2M109 4l0 1M116 29l1 2M9 14l0 1M109 46l2 1M119 43l-1 1M44 12l0 1M77 42l2 1M29 14l2 1M83 27l2 1M26 19l0 1M24 26l1 1M97 31l1 2M13 46l2 1M95 36l-1 1M91 20l1 2M45 39l-1 1M98 14l1 1M31 46l0 1M13 16l-1 2M112 47l2 1M121 24l1 2M94 18l0 1M44 19l1 2M106 9l1 1M42 42l0 1M72 36l2 1M38 8l2 1M93 12l0 1M102 17l-1 2M39 17l1 2M106 32l-1 1M19 11l1 1M30 10l2 1M115 47l0 1M51 18l2 1M60 34l1 2M14 9l-1 1M36 12l2 2M26 25l0 2M31 47l-1 1M98 28l1 2M113 14l1 1M41 3l2 1M62 45l-1 1M24 8l1 2M91 25l2 2M22 18l2 1M40 23l1 2M87 5l2 2M36 18l0 2M3 10l-1 2M72 15l-1 1M117 10l-1 1"
                stroke="#c3d5ec"
                opacity="0.6"
              />
              <path
                d="M43 11l1 2M87 44l0 2M48 27l1 2M93 7l1 1M7 2l2 1M49 37l-1 1M96 34l1 1M34 8l2 1M96 10l0 2M71 42l-1 1M132 15l2 1M40 38l2 2M104 4l0 2M93 11l0 1M62 4l2 2M130 9l-1 2M88 20l-1 1M60 19l1 2M130 46l1 2M5 14l-1 2M17 28l1 1M83 19l0 2M132 10l-1 2M72 15l2 1M28 23l2 2M88 15l2 1M81 30l2 1M12 36l0 1M108 8l1 2M67 20l2 1M79 2l0 1M96 5l0 2M24 1l0 2M100 42l0 1M105 8l0 2M97 16l-1 1M127 14l-1 2M36 38l2 1M10 20l2 1M111 22l-1 1M23 33l-1 2M10 5l0 1M66 14l-1 1M100 8l-1 1M124 5l1 1M86 13l1 2M95 32l1 1M77 10l0 1M34 33l0 1M134 34l1 1M83 19l2 1M18 6l2 1M75 38l1 1M46 38l0 2M127 5l-1 1M50 22l0 2M31 22l-1 2M62 33l0 1M51 14l1 1M84 20l-1 1M33 8l-1 2M94 29l2 1M58 34l0 2M89 4l1 1M16 24l1 1M73 1l-1 2M79 14l-1 1M32 23l1 2M90 17l0 1M23 17l-1 2M33 5l-1 1M97 34l-1 2M93 35l1 1M110 31l-1 1M75 38l1 1M14 11l-1 1M113 10l0 2M49 37l0 2M36 4l0 2M12 8l0 2M3 13l1 1M4 3l-1 2M88 33l1 1M135 31l2 2M63 47l2 2M68 10l0 1M9 27l1 1M22 6l0 2M26 22l-1 2M6 4l0 1M132 25l0 1M69 21l1 1M30 30l0 1M22 4l-1 1M46 42l-1 1M134 20l0 2M119 32l0 1M104 44l0 1M131 37l2 1M5 46l2 1M29 6l-1 2M56 20l-1 2M41 12l2 1M57 3l0 1M55 14l-1 2M97 44l2 1M89 23l0 1M33 45l0 2M54 30l0 1M66 32l1 1"
                stroke="#fff"
                opacity="0.8"
              />
            </g>
          </pattern>
        </defs>
        <path
          className="footer-snow-ground"
          d={snowPath(snow, width)}
          fill="url(#drift)"
        />
        <path d={snowPath(snow, width)} fill="url(#grain)" />
      </svg>
    </div>
  );
}
