import {
  barLook,
  cards,
  everything,
  inRow,
  nav,
  page,
  root,
  set,
  sky,
  slider,
  variable,
  type Group,
  type Options,
} from "./option";

// The layout on computers and tablets: screens wider than a phone. The usual
// values are what a laptop shows; many of them grow a little with the screen.
export const wide: Group[] = [
  {
    name: "Whole site",
    options: [
      everything,
      slider(
        "width",
        "Width of the content",
        [800, 1120, 1700],
        (v) => `${root}{--max-w:calc(${v}px + 2*var(--gutter))}`,
        { step: 20 },
      ),
      slider("side", "Space at the sides", [12, 55, 140], variable("--gutter")),
      slider(
        "gap",
        "Space between Home sections",
        [8, 40, 130],
        set(".home .hm-section", "padding-block"),
        { step: 2 },
      ),
      slider(
        "cards",
        "Rounded corners of cards",
        [0, 14, 32],
        (v) => `${cards}{border-radius:${v}px!important}`,
      ),
      slider(
        "corners",
        "Rounded corners of buttons",
        [0, 9, 18],
        variable("--radius-btn"),
      ),
      ...sky,
    ],
  },
  {
    name: "Menu bar",
    options: [
      barLook,
      {
        key: "entries",
        label: "Menu entries",
        choices: {
          "Icon above word": "",
          "Icon beside word": `${nav} .nav-link{flex-direction:row!important;gap:8px!important}`,
          "Words only": `${nav} .nav-link .nav-ico{display:none!important}`,
          "Icons only": `${nav} .nav-link .nav-label{position:absolute!important;opacity:0!important}`,
        },
      },
      slider(
        "barHeight",
        "Height",
        [46, 60, 100],
        (v) => `${root}{--nav-h:${v + 8}px}${nav} .nav-inner{height:${v}px}`,
      ),
      slider(
        "barCorners",
        "Rounded corners",
        [0, 16, 30],
        (v) => `${nav} .nav-inner{border-radius:${v}px}`,
      ),
      slider(
        "logo",
        "Name size",
        [15, 25, 42],
        (v) => `${nav} .nav-logo{font-size:${v}px!important}`,
      ),
      slider(
        "links",
        "Words in the menu",
        [10, 15, 21],
        (v) => `${nav} .nav-link .nav-label{font-size:${v}px!important}`,
      ),
      slider(
        "icons",
        "Icons in the menu",
        [12, 21, 34],
        (v) =>
          `${nav} .nav-link .nav-ico svg{width:${v}px!important;height:${v}px!important}`,
      ),
    ],
  },
  {
    name: "Titles and text",
    options: [
      slider("title", "Titles", [22, 41, 80], variable("--fs-page")),
      slider(
        "name",
        "Your name on Home",
        [36, 82, 130],
        (v) => `${page} .hm-hero{--hs-name:${v}px}`,
      ),
      slider(
        "line",
        "Line under your name",
        [15, 25, 42],
        (v) => `${page} .hm-hero{--hs-line:${v}px}`,
      ),
      slider(
        "intro",
        "Introduction on Home",
        [14, 20, 30],
        (v) => `${page} .hm-hero{--hs-intro:${v}px}`,
      ),
      slider(
        "sub",
        "Lines under titles",
        [13, 20, 30],
        set(":is(.hm-head>p:last-child,.ct-page .ct-hin p)", "font-size"),
      ),
      slider(
        "foot",
        "Footer text",
        [11, 13, 20],
        set(
          'footer[role="contentinfo"] :is(p,.footer-col li,.footer-col li a)',
          "font-size",
        ),
      ),
    ],
  },
  {
    name: "Buttons and filters",
    options: [
      slider(
        "button",
        "Button height on Home",
        [36, 53, 80],
        (v) =>
          `${page} .hm-actions .hm-button{min-height:${v}px!important;padding-block:0!important}`,
      ),
      slider(
        "wideButton",
        "Space inside buttons on Home",
        [10, 30, 70],
        set(".hm-actions .hm-button", "padding-inline"),
      ),
      slider(
        "chip",
        "Filter height",
        [26, 36, 54],
        set(":is(.pj-chip,.ce-chip,.ct-page .ct-chip)", "min-height"),
      ),
    ],
  },
  {
    name: "Home sections",
    options: [
      slider(
        "school",
        "Newest school's logo",
        [80, 230, 360],
        set(".ed-main img", "width"),
        { step: 5 },
      ),
      slider("tool", "Tool logos", [20, 32, 64], (v) => {
        const row = `${page} .tk-row:not(.tk-fav) .tk-logos li`;
        return `${row} img{width:${v}px!important;height:${v}px!important}${row}>span{width:${v + 2}px!important;height:${v + 2}px!important}`;
      }),
      slider("favourite", "Favourite tool logos", [28, 50, 90], (v) => {
        const row = `${page} .tk-fav .tk-logos li`;
        return `${row} img{width:${v}px!important;height:${v}px!important}${row}>span{width:${v + 4}px!important;height:${v + 4}px!important}`;
      }),
      slider(
        "award",
        "Achievement logos",
        [60, 140, 260],
        (v) => `${page} .ac-logo{width:min(100%,${v}px)!important}`,
        { step: 5 },
      ),
      slider(
        "face",
        "YouTube circles",
        [50, 99, 130],
        set(".hm-channels .hm-face", "width"),
      ),
    ],
  },
  {
    name: "Projects",
    options: [
      slider("columns", "Projects in a row", [1, 3, 4], inRow(".pj-grid"), {
        unit: "",
      }),
      slider(
        "project",
        "Project names",
        [14, 19, 34],
        set(".ct-page .pj .pj-title", "font-size"),
      ),
      slider(
        "tall",
        "Height of a project",
        [190, 236, 420],
        set(".pj-card", "min-height"),
        { step: 2 },
      ),
      slider(
        "between",
        "Space between projects",
        [0, 12, 70],
        set(".pj-grid", "row-gap"),
        { step: 2 },
      ),
      slider(
        "window",
        "Name in the project window",
        [18, 30, 54],
        set(".pw .pw-head h2", "font-size"),
      ),
    ],
  },
  {
    name: "Certificates and Contact",
    options: [
      slider("certs", "Certificates in a row", [1, 3, 5], inRow(".ce-grid"), {
        unit: "",
      }),
      slider(
        "certName",
        "Certificate names",
        [11, 15, 24],
        set(".ct-page .ce-title h3", "font-size"),
      ),
      slider("contact", "Contact icons", [22, 34, 60], (v) =>
        ["width", "height"].map((n) => set(".ct-page .ct-ic", n)(v)).join(""),
      ),
      slider(
        "message",
        "Message box height",
        [90, 157, 380],
        set(".ct-page .ct-f textarea", "min-height"),
        { step: 2 },
      ),
    ],
  },
];

export const wideLayouts: Record<string, Options> = {
  Usual: {},
  Compact: {
    all: 90,
    gap: 24,
    barHeight: 54,
    title: 36,
    name: 68,
    button: 46,
  },
  Roomy: { gap: 72, side: 80, between: 34, cards: 20 },
  Wide: { width: 1500, columns: 4, certs: 4 },
  "Big text": { all: 110, title: 46, intro: 22, project: 23 },
  Calm: { snow: "Hidden", stars: "Hidden", bar: "Solid", cards: 8 },
};
