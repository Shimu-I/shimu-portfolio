import type { CSSProperties } from "react";

// A size and outline drawn in the admin preview, kept as text:
// "240x64;0,0 100,0 100,100 0,100". 0 means the usual size. Points are
// percentages of the box, so a shape keeps its form when resized.
export type Point = [number, number];
export type Shape = { w: number; h: number; points: Point[] };

export const presets: Record<string, Point[]> = {
  Rectangle: [],
  Slanted: [
    [8, 0],
    [100, 0],
    [92, 100],
    [0, 100],
  ],
  Notched: [
    [0, 0],
    [100, 0],
    [100, 70],
    [90, 100],
    [0, 100],
  ],
  Hexagon: [
    [10, 0],
    [90, 0],
    [100, 50],
    [90, 100],
    [10, 100],
    [0, 50],
  ],
  Arrow: [
    [0, 0],
    [88, 0],
    [100, 50],
    [88, 100],
    [0, 100],
  ],
  Diamond: [
    [50, 0],
    [100, 50],
    [50, 100],
    [0, 50],
  ],
};

const within = (n: number, low: number, high: number) =>
  Math.min(high, Math.max(low, Math.round(n) || 0));

export function parseShape(text: unknown): Shape {
  const [size = "", outline = ""] = String(text ?? "").split(";");
  const [w, h] = size.split("x").map(Number);
  const points = outline
    .split(" ")
    .map((p) => p.split(",").map(Number))
    .filter((p) => p.length === 2 && p.every(Number.isFinite))
    .slice(0, 16)
    .map(([x, y]): Point => [within(x, 0, 100), within(y, 0, 100)]);
  return {
    w: w ? within(w, 40, 1200) : 0,
    h: h ? within(h, 24, 800) : 0,
    points: points.length >= 3 ? points : [],
  };
}

export function formatShape({ w, h, points }: Shape) {
  if (!w && !h && !points.length) return "";
  return `${w}x${h};${points.map((p) => p.join(",")).join(" ")}`;
}

// Whatever was stored, made safe.
export const cleanShape = (text: unknown) => formatShape(parseShape(text));

// What an element needs to take the shape. The CSS is in app/home.css.
export function shaped(text: string | undefined) {
  const { w, h, points } = parseShape(text);
  if (!w && !h && !points.length) return {};
  return {
    "data-shape": formatShape({ w, h, points }),
    "data-sw": w ? "" : undefined,
    "data-sh": h ? "" : undefined,
    "data-clip": points.length ? "" : undefined,
    style: {
      "--sw": `${w}px`,
      "--sh": `${h}px`,
      "--clip": `polygon(${points.map(([x, y]) => `${x}% ${y}%`).join(",")})`,
    } as CSSProperties,
  };
}
