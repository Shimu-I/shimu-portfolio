"use client";
import { useEffect, useRef } from "react";
import { drawFlakes } from "@/lib/flakes";
import type { Hero } from "@/lib/hero";
import { everyFrame, onPhone, sameScreen } from "@/lib/pace";

type Flake = {
  x: number;
  y: number;
  size: number;
  kind: number;
  speed: number;
  phase: number;
  angle: number;
  spin: number;
  push: number;
  lift: number;
  gone: number; // frames until a popped flake comes back
  pop: number; // frames left of the little burst
};

// Snowflakes falling over the whole Home page. They slide away from the
// pointer, and a click makes one disappear.
export default function Snow({ settings }: { settings: Hero["snow"] }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const { amount, smallest, largest, color, shapes } = settings;
    const sprites = drawFlakes(color);
    const mouse = { x: -999, y: -999 };
    let w = 0;
    let h = 0;
    let stop = () => {};
    let flakes: Flake[] = [];
    let popped = 0;

    const make = (top: boolean): Flake => {
      // more of the smaller ones
      const size = smallest + Math.random() ** 2 * (largest - smallest);
      return {
        x: Math.random() * w,
        y: top ? -size : Math.random() * h,
        size,
        kind: shapes[Math.floor(Math.random() * shapes.length)],
        speed: 0.3 + size / 55,
        phase: Math.random() * 7,
        angle: Math.random() * 7,
        spin: (Math.random() - 0.5) * 0.01,
        push: 0,
        lift: 0,
        gone: 0,
        pop: 0,
      };
    };
    const draw = (steps = 1) => {
      ctx.clearRect(0, 0, w, h);
      flakes.forEach((f, i) => {
        if (f.gone) {
          if (f.pop) {
            const t = 1 - f.pop / 24;
            f.pop = Math.max(0, f.pop - steps);
            ctx.globalAlpha = 1 - t;
            ctx.fillStyle = "#9cc8ff";
            for (let k = 0; k < 6; k++) {
              const a = (k * Math.PI) / 3 + f.angle;
              const d = f.size * (0.3 + t);
              ctx.beginPath();
              ctx.arc(
                f.x + Math.cos(a) * d,
                f.y + Math.sin(a) * d,
                2.4 * (1 - t) + 0.6,
                0,
                7,
              );
              ctx.fill();
            }
          }
          f.gone = Math.max(0, f.gone - steps);
          if (!f.gone) flakes[i] = make(true);
          return;
        }
        for (let step = 0; step < steps && !still; step++) {
          const dx = f.x - mouse.x;
          const dy = f.y - mouse.y;
          const d = Math.hypot(dx, dy);
          const reach = 90 + f.size;
          if (d < reach && d > 0) {
            f.push += (dx / d) * (1 - d / reach) * 1.2;
            f.lift += (dy / d) * (1 - d / reach) * 1.2;
          }
          f.push *= 0.93;
          f.lift *= 0.93;
          f.phase += 0.012;
          f.angle += f.spin;
          f.x += Math.sin(f.phase) * 0.35 + f.push;
          f.y += f.speed + f.lift;
          if (f.y > h + f.size) flakes[i] = f = make(true);
          if (f.x < -f.size) f.x = w + f.size;
          if (f.x > w + f.size) f.x = -f.size;
        }
        ctx.save();
        ctx.globalAlpha = 0.9;
        ctx.translate(f.x, f.y);
        ctx.rotate(f.angle);
        ctx.drawImage(
          sprites[f.kind],
          -f.size / 2,
          -f.size / 2,
          f.size,
          f.size,
        );
        ctx.restore();
      });
    };
    const size = () => {
      if (sameScreen(w, h, canvas)) return;
      w = canvas.width = canvas.clientWidth;
      h = canvas.height = canvas.clientHeight;
      // fewer on small screens
      const share = (w * h) / (onPhone() ? 2000000 : 1200000);
      const count = Math.round(amount * Math.min(1, share));
      flakes = Array.from({ length: count }, () => make(false));
      draw();
    };
    const move = (e: PointerEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    const leave = () => {
      mouse.x = mouse.y = -999;
    };
    const click = (e: MouseEvent) => {
      if (document.documentElement.dataset.snow === "off") return;
      // flakes are hidden behind the footer
      if ((e.target as Element).closest?.("footer")) return;
      const hit = flakes.find(
        (f) =>
          !f.gone &&
          Math.hypot(f.x - e.clientX, f.y - e.clientY) <
            Math.max(18, f.size / 2),
      );
      if (!hit) return;
      hit.gone = 600;
      hit.pop = 24;
      canvas.dataset.popped = String(++popped);
      if (still) draw();
    };

    size();
    if (!still)
      stop = everyFrame((steps) => {
        // switched off with the button: nothing to draw
        if (document.documentElement.dataset.snow !== "off") draw(steps);
      });
    addEventListener("resize", size);
    addEventListener("pointermove", move);
    addEventListener("click", click, true);
    document.addEventListener("pointerleave", leave);
    return () => {
      stop();
      removeEventListener("resize", size);
      removeEventListener("pointermove", move);
      removeEventListener("click", click, true);
      document.removeEventListener("pointerleave", leave);
    };
  }, [settings]);
  return <canvas ref={ref} className="hm-snow" aria-hidden="true" />;
}
