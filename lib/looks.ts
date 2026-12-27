// Ready-made looks for a picked part of the page, in both themes.
const words = (at: string) =>
  `${at},${at} *{color:#fff!important;-webkit-text-fill-color:#fff!important}`;
const box = (at: string, css: string) =>
  `${at}{${css
    .split(";")
    .map((d) => `${d}!important`)
    .join(";")}}`;

export const looks: Record<string, (at: string) => string> = {
  Glass: (at) =>
    box(
      at,
      "background:rgba(140,170,255,.14);backdrop-filter:blur(12px);border:1px solid rgba(150,180,255,.45);box-shadow:inset 0 1px 0 rgba(255,255,255,.3)",
    ),
  Glow: (at) =>
    box(
      at,
      "border:1px solid #4d8dff;box-shadow:0 0 20px rgba(77,141,255,.55)",
    ),
  Outline: (at) =>
    box(at, "background:none;border:1.5px solid #4d8dff;box-shadow:none"),
  Shadow: (at) => box(at, "box-shadow:0 12px 26px rgba(0,0,0,.45)"),
  "Blue gradient": (at) =>
    box(
      at,
      "background:linear-gradient(135deg,#0f52ba,#2f6bff);border-color:transparent",
    ) + words(at),
  "Purple gradient": (at) =>
    box(
      at,
      "background:linear-gradient(135deg,#4b3fd8,#8b4dff);border-color:transparent",
    ) + words(at),
  "Night sky": (at) =>
    box(
      at,
      "background:radial-gradient(120% 140% at 80% 0%,#1b3f9c,#070b26 65%);border:1px solid rgba(120,160,255,.35)",
    ) + words(at),
  Plain: (at) =>
    box(
      at,
      "background:none;border-color:transparent;box-shadow:none;backdrop-filter:none",
    ),
};
