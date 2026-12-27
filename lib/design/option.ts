// The parts a design option is made of. Each one turns into a small piece of
// CSS that wins over the site's own; what is left alone stays as it is.
export type Options = Record<string, number | string>;

type Slider = {
  key: string;
  label: string;
  min: number;
  max: number;
  step?: number;
  usual: number;
  unit?: string;
  css: (value: number) => string;
};
type Menu = {
  key: string;
  label: string;
  // the first one is the usual look
  choices: Record<string, string>;
};
type Colour = {
  key: string;
  label: string;
  colour: string;
  css: (value: string) => string;
};
export type Option = Slider | Menu | Colour;
export type Group = { name: string; options: Option[] };

// the admin's own screens keep their look
export const root = "html:root:not(:has(.cms-shell))";
export const page = `${root} body`;
export const nav = `${page} nav[aria-label="Main navigation"]`;
export const cards = `${page} :is(.hm-card,.ce-grid .ce-card,.ct-spot,.own-card,.pw,.pw-scroll)`;

export const slider = (
  key: string,
  label: string,
  [min, usual, max]: [number, number, number],
  css: (value: number) => string,
  more: { step?: number; unit?: string } = {},
): Slider => ({ key, label, min, max, usual, css, ...more });

// one "name:value" for many places
export const set =
  (at: string, name: string, unit = "px") =>
  (value: number) =>
    `${page} ${at}{${name}:${value}${unit}!important}`;
export const inRow = (at: string) => (value: number) =>
  `${page} ${at}{grid-template-columns:repeat(${value},minmax(0,1fr))!important}`;
export const variable = (name: string) => (value: number) =>
  `${root}{${name}:${value}px}`;

export const everything = slider(
  "all",
  "Size of everything",
  [70, 100, 130],
  (v) =>
    `${page} :is(.hm-hero,.home .hm-section,.ct-page .ct,.own-page,footer .container){zoom:${v / 100}}`,
  { step: 5, unit: "%" },
);
export const sky: Option[] = [
  {
    key: "snow",
    label: "Falling snow",
    choices: { Shown: "", Hidden: `${page} .hm-snow{display:none!important}` },
  },
  {
    key: "stars",
    label: "Stars and lines behind the page",
    choices: {
      Shown: "",
      Hidden: `${page} :is(.hm-stars,.ct-sky){display:none!important}`,
    },
  },
];
export const barLook: Option = {
  key: "bar",
  label: "Look",
  choices: {
    Glass: "",
    Solid: `${nav} .nav-inner{background:var(--bg)!important;backdrop-filter:none!important}`,
    Clear: `${nav} .nav-inner{background:none!important;border-color:transparent!important;box-shadow:none!important;backdrop-filter:blur(10px)!important}`,
    "Full width": `${nav} .nav-inner{margin-top:0!important;border-width:0 0 1px!important;border-radius:0!important;max-width:none!important;width:100%!important}${nav}{padding-inline:0!important}`,
  },
};
