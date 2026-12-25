"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { drawFlakes, kinds } from "@/lib/flakes";

type Flake = {
  x: number;
  y: number;
  size: number;
  kind: number;
  angle: number;
  col: number;
  hop: number; // frames left of the little jump when rolling
};

// Snow that gathers at the foot of the Home page. A new flake sits on top of
// the heap and pushes the one that was there down the side.
export default function SnowPile() {
  const home = usePathname() === "/";
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!home) return;
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sprites = drawFlakes("#cfe6ff");
    const step = 17; // width of one column of the heap
    let w = 0;
    let h = 0;
    let columns: Flake[][] = [];
    let falling: Flake[] = [];
    let frame = 0;
    let tick = 0;
    let landed = 0;
    let seen = false;

    const make = (): Flake => {
      // flakes gather under three spots, so the snow forms soft mounds
      const spot = [0.18, 0.5, 0.82][Math.floor(Math.random() * 3)];
      const spread = (Math.random() - Math.random()) * Math.min(160, w * 0.14);
      const col = Math.max(
        0,
        Math.min(columns.length - 1, Math.round((spot * w + spread) / step)),
      );
      return {
        x: (col + 0.5) * step,
        y: -10,
        size: 16 + Math.random() * 8,
        kind: Math.floor(Math.random() * kinds),
        angle: Math.random() * 7,
        col,
        hop: 0,
      };
    };
    const place = (col: number, level: number) => ({
      x: (col + 0.5) * step + (level % 2 ? 4 : -4),
      y: h - 10 - level * 12,
    });
    // roll downhill until neither side is lower
    const settle = (f: Flake, from: number) => {
      let col = from;
      for (;;) {
        const here = columns[col].length;
        const sides = [col - 1, col + 1].filter(
          (c) => columns[c] && columns[c].length < here,
        );
        if (!sides.length) break;
        col = sides[Math.floor(Math.random() * sides.length)];
      }
      f.col = col;
      columns[col].push(f);
    };
    const land = (f: Flake) => {
      const stack = columns[f.col];
      const top = stack.pop();
      stack.push(f);
      if (top) {
        // the old top one rolls off to a side
        const sides = [f.col - 1, f.col + 1].filter((c) => columns[c]);
        const side = sides[Math.floor(Math.random() * sides.length)];
        top.hop = 24;
        settle(top, side ?? f.col);
      }
      // the oldest snow melts away, so the heap never fills the footer
      let total = columns.reduce((n, c) => n + c.length, 0);
      while (total-- > columns.length * 1.6) {
        const tallest = columns.reduce((a, b) => (b.length > a.length ? b : a));
        tallest.shift();
      }
      canvas.dataset.landed = String(++landed);
    };

    const stamp = (f: Flake, lift = 0, alpha = 0.92) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(f.x, f.y - lift);
      ctx.rotate(f.angle);
      ctx.drawImage(sprites[f.kind], -f.size / 2, -f.size / 2, f.size, f.size);
      ctx.restore();
    };
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      columns.forEach((stack, col) =>
        stack.forEach((f, level) => {
          const to = place(col, level);
          const dx = (to.x - f.x) * 0.08;
          f.x += dx;
          f.y += (to.y - f.y) * 0.1;
          f.angle += dx * 0.09;
          if (f.hop) f.hop--;
          stamp(f, Math.sin((f.hop / 24) * Math.PI) * 14);
        }),
      );
      falling.forEach((f) => stamp(f, 0, Math.min(0.92, (f.y + 10) / 40)));
    };
    const loop = () => {
      if (tick++ % 40 === 0) falling.push(make());
      falling = falling.filter((f) => {
        f.y += 1.3;
        f.x += Math.sin((f.y + f.size * 9) / 18) * 0.4;
        f.angle += 0.012;
        if (f.y < place(f.col, columns[f.col].length).y) return true;
        land(f);
        return false;
      });
      draw();
      frame = requestAnimationFrame(loop);
    };
    const run = () => {
      cancelAnimationFrame(frame);
      if (seen && !still && columns.length) frame = requestAnimationFrame(loop);
    };
    // start with some snow already lying there
    const fill = () => {
      if (!canvas.clientWidth || canvas.clientWidth === w) return;
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      const ratio = Math.min(2, devicePixelRatio);
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      ctx.scale(ratio, ratio);
      columns = Array.from({ length: Math.floor(w / step) }, () => []);
      falling = [];
      for (let i = 0; i < columns.length * 0.9; i++) {
        const f = make();
        settle(f, f.col);
      }
      columns.forEach((stack, col) =>
        stack.forEach((f, level) => Object.assign(f, place(col, level))),
      );
      draw();
      run();
    };

    const resized = new ResizeObserver(fill);
    resized.observe(canvas);
    const visible = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      run();
    });
    visible.observe(canvas);
    return () => {
      cancelAnimationFrame(frame);
      resized.disconnect();
      visible.disconnect();
    };
  }, [home]);
  if (!home) return null;
  return <canvas ref={ref} className="footer-snow" aria-hidden="true" />;
}
