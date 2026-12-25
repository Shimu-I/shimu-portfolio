import { cleanShape } from "./shape";

// What the top of the Home page shows. Edited at /admin/hero.
export const icons = {
  brain:
    "M12 5a3 3 0 1 0-6 .1 4 4 0 0 0-2.5 5.8 4 4 0 0 0 .5 6.6A4 4 0 1 0 12 18zM12 5a3 3 0 1 1 6 .1 4 4 0 0 1 2.5 5.8 4 4 0 0 1-.5 6.6A4 4 0 1 1 12 18zM15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4",
  "neural net":
    "M2 6.5a2 2 0 1 0 4 0 2 2 0 1 0-4 0M2 17.5a2 2 0 1 0 4 0 2 2 0 1 0-4 0M10 4a2 2 0 1 0 4 0 2 2 0 1 0-4 0M10 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0M10 20a2 2 0 1 0 4 0 2 2 0 1 0-4 0M18 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0M6 6l4-1.5M5.6 7.7l4.8 3.3M5.6 16.3l4.8-3.3M6 18l4 1.5M13.6 5.2l4.8 5.4M14 12h4M13.6 18.8l4.8-5.4",
  language:
    "M4 4h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H9l-6 4V5a1 1 0 0 1 1-1zM8 8.5h8M8 12.5h5",
  vision:
    "M3 7V4a1 1 0 0 1 1-1h3M17 3h3a1 1 0 0 1 1 1v3M21 17v3a1 1 0 0 1-1 1h-3M7 21H4a1 1 0 0 1-1-1v-3M5.5 12s2.4-4 6.5-4 6.5 4 6.5 4-2.4 4-6.5 4-6.5-4-6.5-4zM12 10.8a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4z",
  "data search":
    "M3 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM3 6v12c0 1.5 2.7 2.7 6.3 3M19 6v4M3 12c0 1.4 2.3 2.5 5.5 2.9M15.5 13a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM18 19l3 3",
  chip: "M7 7h10v10H7zM10 10h4v4h-4zM9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M3 15h4M17 9h4M17 15h4",
  network:
    "M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 3v6M12 15v6M4.2 7.5l5.2 3M14.6 13.5l5.2 3M4.2 16.5l5.2-3M14.6 10.5l5.2-3",
  chat: "M3 5h13v9H8l-4 3v-3H3zM16 9h5v9h-1v3l-4-3h-5v-4",
  camera: "M3 8h4l2-3h6l2 3h4v11H3zM12 10a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z",
  rocket:
    "M14 4c3-1.5 6-1 6-1s.5 3-1 6l-6 7-5-5zM8 11H4l3-4h4M13 16v4l4-3v-4M6 16l-3 5 5-3",
  code: "M8 6l-6 6 6 6M16 6l6 6-6 6M14 4l-4 16",
  flask:
    "M9 3h6M10 3v6L4.5 19a1.5 1.5 0 0 0 1.3 2h12.4a1.5 1.5 0 0 0 1.3-2L14 9V3M7.5 15h9",
};
export type IconName = keyof typeof icons;
export const shapeNames = [
  "Classic star",
  "Fern",
  "Hexagon",
  "Diamond tips",
  "Little plates",
  "Wide forks",
];

export type Hero = {
  badge: string;
  first: string;
  last: string;
  tagline: string;
  intro: string;
  chips: { name: string; icon: IconName; shape?: string }[];
  buttons: {
    text: string;
    link: string;
    style: "filled" | "outline";
    shape?: string;
  }[];
  stats: { value: string; label: string; icon: IconName; shape?: string }[];
  background: string;
  snow: {
    on: boolean;
    amount: number;
    smallest: number;
    largest: number;
    color: string;
    shapes: number[];
  };
};

// Shown until something else is published.
export const defaultHero: Hero = {
  badge: "Aspiring AI & ML Engineer · AI Research",
  first: "Jasmin Sultana",
  last: "Shimu",
  tagline:
    "A mind full of questions, ideas in motion,\nand **AI** to explore them further.",
  intro:
    "I explore and build intelligent systems through **Machine Learning**, **Deep Learning**, and **Artificial Intelligence**. Driven by curiosity, I experiment with data, models, and emerging technologies to turn ideas into practical solutions.",
  chips: [
    { name: "Machine Learning", icon: "brain" },
    { name: "Deep Learning", icon: "neural net" },
    { name: "NLP & LLMs", icon: "language" },
    { name: "Computer Vision", icon: "vision" },
    { name: "RAG & AI Systems", icon: "data search" },
  ],
  buttons: [
    { text: "View Projects ↗", link: "/projects", style: "filled" },
    {
      text: "Download CV",
      link: "/Jasmin-Sultana-Shimu-CV.pdf",
      style: "outline",
    },
  ],
  stats: [
    { value: "11", label: "Software Projects", icon: "code" },
    { value: "3", label: "Research Projects", icon: "flask" },
  ],
  background: "/snow-sky.webp",
  snow: {
    on: true,
    amount: 46,
    smallest: 14,
    largest: 34,
    color: "#a9d2ff",
    shapes: [0, 1, 2, 3, 4, 5],
  },
};

const safeLink = /^(https?:\/\/|mailto:|#|\/(?![/\\]))/i;

// Makes anything that was typed or stored safe to draw. Missing parts come
// from the default; a message says what is wrong.
export function cleanHero(input: unknown): { hero: Hero; error?: string } {
  const from = { ...defaultHero, ...(input as Partial<Hero>) };
  let error: string | undefined;
  const text = (v: unknown, max: number) =>
    String(v ?? "")
      .trim()
      .slice(0, max);
  const list = <T>(v: unknown, max: number): T[] =>
    Array.isArray(v) ? v.slice(0, max) : [];
  const icon = (v: unknown): IconName =>
    Object.hasOwn(icons, String(v)) ? (v as IconName) : "chip";
  const number = (v: unknown, low: number, high: number) =>
    Math.min(high, Math.max(low, Math.round(Number(v)) || low));
  const link = (v: unknown, what: string) => {
    const value = text(v, 500);
    if (safeLink.test(value)) return value;
    error ??= `${what} must start with https:// or /.`;
    return "";
  };

  const shape = (v: unknown) => {
    const value = cleanShape(v);
    return value ? { shape: value } : {};
  };

  const snow = { ...defaultHero.snow, ...from.snow };
  const shapes = list<number>(snow.shapes, 6).filter(
    (n) => Number.isInteger(n) && n >= 0 && n < shapeNames.length,
  );
  const smallest = number(snow.smallest, 6, 80);
  const hero: Hero = {
    badge: text(from.badge, 120),
    first: text(from.first, 60),
    last: text(from.last, 60),
    tagline: text(from.tagline, 300),
    intro: text(from.intro, 800),
    chips: list<Hero["chips"][number]>(from.chips, 12)
      .map((c) => ({
        name: text(c.name, 40),
        icon: icon(c.icon),
        ...shape(c.shape),
      }))
      .filter((c) => c.name),
    buttons: list<Hero["buttons"][number]>(from.buttons, 4)
      .filter((b) => text(b.text, 40))
      .map((b) => ({
        text: text(b.text, 40),
        link: link(b.link, `The link of “${text(b.text, 40)}”`),
        style: b.style === "filled" ? "filled" : "outline",
        ...shape(b.shape),
      })),
    stats: list<Hero["stats"][number]>(from.stats, 4)
      .map((s) => ({
        value: text(s.value, 12),
        label: text(s.label, 40),
        icon: icon(s.icon),
        ...shape(s.shape),
      }))
      .filter((s) => s.value || s.label),
    background: from.background ? link(from.background, "The wallpaper") : "",
    snow: {
      on: snow.on !== false,
      amount: number(snow.amount, 0, 150),
      smallest,
      largest: number(snow.largest, smallest, 80),
      color: /^#[0-9a-f]{6}$/i.test(snow.color)
        ? snow.color
        : defaultHero.snow.color,
      shapes: shapes.length ? shapes : defaultHero.snow.shapes,
    },
  };
  if (!hero.first && !hero.last) error ??= "Your name is needed.";
  return { hero, error };
}
