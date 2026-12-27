// What can be set for the whole site on a phone, from Phone View in the admin.
// Each choice is a small piece of CSS that wins over app/phone.css; what is
// left alone keeps the size given there.

export type PhoneOptions = Record<string, number | string>;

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
export type Option = Slider | Menu;
export type Group = { name: string; options: Option[] };

const page = "html:root body";
const nav = `${page} nav[aria-label="Main navigation"]`;
const panel = `${page} .mobile-nav`;
const rows = `${page} :is(.tk-tabs,.pj-filters,.ce-chips)`;
const cards = `${page} :is(.hm-card,.ce-grid .ce-card,.ct-spot,.own-card,.pw,.pw-scroll)`;

const slider = (
  key: string,
  label: string,
  [min, usual, max]: [number, number, number],
  css: (value: number) => string,
  more: { step?: number; unit?: string } = {},
): Slider => ({ key, label, min, max, usual, css, ...more });

export const groups: Group[] = [
  {
    name: "Whole site",
    options: [
      slider(
        "all",
        "Size of everything",
        [70, 100, 130],
        (v) =>
          `${page} :is(.hm-hero,.home .hm-section,.ct-page .ct,.own-page,footer .container){zoom:${v / 100}}`,
        { step: 5, unit: "%" },
      ),
      slider(
        "side",
        "Space at the sides",
        [6, 16, 36],
        (v) => `html:root{--gutter:${v}px}`,
      ),
      slider(
        "gap",
        "Space between Home sections",
        [6, 26, 70],
        (v) => `${page} .home .hm-section{padding-block:${v}px!important}`,
        { step: 2 },
      ),
      slider(
        "cards",
        "Rounded corners of cards",
        [0, 12, 28],
        (v) => `${cards}{border-radius:${v}px!important}`,
      ),
      slider(
        "corners",
        "Rounded corners of buttons",
        [0, 9, 18],
        (v) => `html:root{--radius-btn:${v}px}`,
      ),
      {
        key: "snow",
        label: "Falling snow",
        choices: {
          Shown: "",
          Hidden: `${page} .hm-snow{display:none!important}`,
        },
      },
      {
        key: "stars",
        label: "Stars and lines behind the page",
        choices: {
          Shown: "",
          Hidden: `${page} :is(.hm-stars,.ct-sky){display:none!important}`,
        },
      },
    ],
  },
  {
    name: "Menu bar",
    options: [
      {
        key: "bar",
        label: "Look",
        choices: {
          Glass: "",
          Solid: `${nav} .nav-inner{background:var(--bg)!important;backdrop-filter:none!important}`,
          Clear: `${nav} .nav-inner{background:none!important;border-color:transparent!important;box-shadow:none!important;backdrop-filter:blur(10px)!important}`,
          "Full width": `${nav} .nav-inner{margin-top:0!important;border-width:0 0 1px!important;border-radius:0!important;max-width:none!important;width:100%!important}${nav}{padding-inline:0!important}`,
        },
      },
      {
        key: "menu",
        label: "Menu opens as",
        choices: {
          "Small panel": "",
          "Half panel at the right": `${panel}{left:auto!important;width:58vw!important}`,
          "Whole screen": `${panel}{inset:0!important;padding:76px 20px 20px!important;border-radius:0!important;border:0!important}${panel} a{font-size:19px!important;padding-block:14px!important}`,
        },
      },
      slider(
        "barHeight",
        "Height",
        [36, 46, 66],
        (v) =>
          `html:root{--nav-h:${v + 12}px}${nav} .nav-inner{height:${v}px!important}${panel}{top:${v + 14}px}`,
      ),
      slider(
        "barCorners",
        "Rounded corners",
        [0, 13, 24],
        (v) => `${nav} .nav-inner{border-radius:${v}px}`,
      ),
      slider(
        "logo",
        "Name size",
        [13, 18, 28],
        (v) => `${nav} .nav-logo{font-size:${v}px!important}`,
      ),
      slider(
        "icons",
        "Icon size",
        [12, 16, 24],
        (v) =>
          `${nav} :is(.btn-theme,#theme-toggle){font-size:${v}px!important}${nav} .hamburger{zoom:${v / 16}}`,
      ),
      slider(
        "links",
        "Words in the open menu",
        [12, 15, 24],
        (v) => `${panel} .mobile-nav-link{font-size:${v}px!important}`,
      ),
    ],
  },
  {
    name: "Titles and text",
    options: [
      slider(
        "title",
        "Titles",
        [18, 26, 42],
        (v) => `html:root{--fs-page:${v}px}`,
      ),
      slider(
        "name",
        "Your name on Home",
        [24, 36, 56],
        (v) => `${page} .hm-hero{--hs-name:${v}px}`,
      ),
      slider(
        "line",
        "Line under your name",
        [13, 18, 28],
        (v) => `${page} .hm-hero{--hs-line:${v}px}`,
      ),
      slider(
        "intro",
        "Introduction on Home",
        [12, 15, 21],
        (v) => `${page} .hm-hero{--hs-intro:${v}px}`,
      ),
      slider(
        "sub",
        "Lines under titles",
        [12, 15, 21],
        (v) =>
          `${page} :is(.hm-head>p:last-child,.ct-page .ct-hin p){font-size:${v}px!important}`,
      ),
      slider(
        "foot",
        "Footer text",
        [11, 14, 19],
        (v) =>
          `${page} footer[role="contentinfo"] :is(p,.footer-col li,.footer-col li a){font-size:${v}px!important}`,
      ),
    ],
  },
  {
    name: "Buttons and filters",
    options: [
      slider(
        "button",
        "Button height",
        [32, 42, 60],
        (v) =>
          `${page} :is(.hm-actions .hm-button,.ct-page .ct-send,.ct-page .ct-actions .btn){min-height:${v}px!important}`,
        { step: 2 },
      ),
      {
        key: "pair",
        label: "The two buttons on Home",
        choices: {
          "Side by side": "",
          "One above the other": `${page} .hm-actions{flex-direction:column!important}${page} .hm-actions .hm-button{flex:none!important;width:100%!important}`,
        },
      },
      {
        key: "filters",
        label: "Filter buttons",
        choices: {
          "One row to swipe": "",
          "All in view": `${rows}{flex-wrap:wrap!important;overflow:visible!important}`,
        },
      },
      slider(
        "chip",
        "Filter height",
        [28, 36, 50],
        (v) =>
          `${page} :is(.tk-tabs button,.pj-chip,.ce-chip,.ct-page .ct-chip){min-height:${v}px!important}`,
        { step: 2 },
      ),
    ],
  },
  {
    name: "Home sections",
    options: [
      slider(
        "school",
        "Newest school's logo",
        [50, 104, 200],
        (v) => `${page} .ed-main img{width:${v}px!important}`,
        { step: 2 },
      ),
      slider(
        "tool",
        "Tool logos",
        [18, 30, 52],
        (v) =>
          `${page} .home .tk-logos li img{width:${v}px!important;height:${v}px!important}${page} .home .tk-logos li>span{width:${v + 4}px!important;height:${v + 4}px!important}`,
      ),
      slider(
        "tools",
        "Tools in a row",
        [2, 4, 6],
        (v) =>
          `${page} .home .tk-logos{grid-template-columns:repeat(${v},minmax(0,1fr))!important}`,
        { unit: "" },
      ),
      slider(
        "award",
        "Achievement logos",
        [40, 84, 150],
        (v) => `${page} .ac-logo{width:min(100%,${v}px)!important}`,
        { step: 2 },
      ),
      slider(
        "face",
        "YouTube circles",
        [34, 54, 90],
        (v) => `${page} .hm-channels .hm-face{width:${v}px!important}`,
        { step: 2 },
      ),
      slider(
        "faces",
        "YouTube circles in a row",
        [2, 4, 5],
        (v) =>
          `${page} .hm-channels{grid-template-columns:repeat(${v},minmax(0,1fr))!important}`,
        { unit: "" },
      ),
    ],
  },
  {
    name: "Projects",
    options: [
      slider(
        "project",
        "Project names",
        [14, 19, 25],
        (v) => `${page} .ct-page .pj .pj-title{font-size:${v}px!important}`,
      ),
      slider(
        "between",
        "Space between projects",
        [4, 18, 50],
        (v) => `${page} .pj-grid{row-gap:${v}px!important}`,
        { step: 2 },
      ),
      slider(
        "art",
        "Picture in the project window",
        [60, 112, 260],
        (v) => `${page} .pw-art{height:${v}px!important}`,
        { step: 4 },
      ),
      slider(
        "window",
        "Name in the project window",
        [15, 22, 34],
        (v) => `${page} .pw .pw-head h2{font-size:${v}px!important}`,
      ),
    ],
  },
  {
    name: "Certificates and Contact",
    options: [
      {
        key: "certs",
        label: "Certificates as",
        choices: {
          "Slim rows": "",
          "Big cards": `${page} .ce-grid .ce-card{display:flex!important;padding:10px 12px!important}${page} .ce-grid .ce-card>.ce-thumb{align-self:stretch!important;aspect-ratio:2.4!important;width:auto!important;margin-bottom:8px!important}`,
          "Two in a row": `${page} .ce-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}${page} .ce-grid .ce-card{display:flex!important;padding:8px!important}${page} .ce-grid .ce-card>.ce-thumb{align-self:stretch!important;aspect-ratio:1.6!important;width:auto!important;margin-bottom:6px!important}${page} .ce-foot{flex-wrap:wrap!important;gap:4px 8px!important}`,
        },
      },
      slider(
        "cert",
        "Certificate picture in a slim row",
        [60, 104, 170],
        (v) =>
          `${page} .ce-grid .ce-card{grid-template-columns:${v}px minmax(0,1fr)!important}`,
        { step: 2 },
      ),
      slider(
        "contact",
        "Contact icons",
        [22, 34, 54],
        (v) =>
          `${page} .ct-page .ct-ic{width:${v}px!important;height:${v}px!important}`,
      ),
      slider(
        "message",
        "Message box height",
        [70, 104, 260],
        (v) => `${page} .ct-page .ct-f textarea{min-height:${v}px!important}`,
        { step: 2 },
      ),
    ],
  },
];

// One click for the whole feel; each slider can be moved afterwards.
export const layouts: Record<string, PhoneOptions> = {
  Usual: {},
  Compact: {
    all: 90,
    gap: 16,
    barHeight: 42,
    title: 24,
    name: 32,
    button: 38,
    between: 12,
  },
  Roomy: { gap: 42, side: 22, button: 48, between: 28, cards: 16 },
  "Big text": { all: 110, title: 28, intro: 16, sub: 16 },
  Calm: { snow: "Hidden", stars: "Hidden", bar: "Solid", cards: 8 },
};

const all = groups.flatMap((g) => g.options);

export function cleanOptions(input: unknown): PhoneOptions | undefined {
  const typed = (input ?? {}) as Record<string, unknown>;
  const kept: PhoneOptions = {};
  for (const o of all) {
    const v = Object.hasOwn(typed, o.key) ? typed[o.key] : undefined;
    if ("choices" in o) {
      if (typeof v === "string" && Object.hasOwn(o.choices, v) && o.choices[v])
        kept[o.key] = v;
    } else if (typeof v === "number" && Number.isFinite(v)) {
      const n = Math.round(Math.min(o.max, Math.max(o.min, v)));
      if (n !== o.usual) kept[o.key] = n;
    }
  }
  return Object.keys(kept).length ? kept : undefined;
}

export const optionsCss = (options: PhoneOptions = {}) =>
  all
    .map((o) => {
      const v = options[o.key];
      if (v === undefined) return "";
      return "choices" in o ? o.choices[v] : o.css(v as number);
    })
    .join("");
