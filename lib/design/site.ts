import { backdrop, readable, underWhite } from "./colour";
import { page, root, type Group } from "./option";

const theme = (name: string) =>
  `html:root[data-theme="${name}"]:not(:has(.cms-shell))`;

// Each theme gets a shade of the colour that can be read on it.
function mainColour(c: string) {
  const deep = `color-mix(in srgb,${c} 72%,#000)`;
  const button = underWhite(c);
  let css = `${root}{--emerald:${c};--deep:${deep};--hover-g:${deep}}`;
  for (const name of ["dark", "light"] as const) {
    const words = readable(c, name);
    css +=
      `${theme(name)}{--grad-em:linear-gradient(90deg,var(--text) 0%,color-mix(in srgb,${words} 60%,var(--text)) 45%,${words} 100%)}` +
      `${theme(name)} .home{--hm-blue:${words};--hm-line:color-mix(in srgb,${words} 42%,transparent)}` +
      `${theme(name)} .ct-page{--sap:color-mix(in srgb,${button} 75%,#000);--sap2:${button};--sap3:${words};--c-glow:color-mix(in srgb,${c} 17%,transparent)}` +
      `${theme(name)} .ct-page .pj{--pj-accent:${c};--pj-accent2:${words}}` +
      `${theme(name)} .pw{--pw-blue:${c};--pw-soft:${words}}`;
  }
  return (
    css +
    `${page} :is(.hm-primary,.pj-chip[aria-pressed="true"],.pw-actions a.pw-main){background:linear-gradient(135deg,color-mix(in srgb,${button} 75%,#000),${button})!important;box-shadow:0 0 20px color-mix(in srgb,${c} 45%,transparent)!important}` +
    `${page} .pj-tabs{border-color:color-mix(in srgb,${c} 45%,transparent)!important;background:color-mix(in srgb,${c} 12%,transparent)!important}` +
    `${page} .pj-tabs button[aria-pressed="true"]{border-color:${c}!important;background:color-mix(in srgb,${c} 32%,transparent)!important}`
  );
}

const headFont = (name: string, kind = "sans-serif") =>
  `${root}{--font-head:"${name}",${kind}}${page} :is(h1,h2,h3.pj-title,.ct-page h1,.ct-page h2){font-family:"${name}",${kind}!important}`;
const bodyFont = (name: string) =>
  `${root}{--font-body:"${name}",system-ui,sans-serif}`;

// The same on computers and phones.
export const site: Group[] = [
  {
    name: "Colours",
    options: [
      {
        key: "main",
        label: "Main colour",
        colour: "#2f6bff",
        css: mainColour,
      },
      {
        key: "night",
        label: "Dark theme background",
        colour: "#04060c",
        css: (c: string) => {
          const back = backdrop(c, "dark");
          return `${theme("dark")}{--bg:${back}}${theme("dark")} body:has(.home){background:${back}}${theme("dark")} .hm-sky{background-color:${back}!important;background-blend-mode:screen}`;
        },
      },
      {
        key: "day",
        label: "Light theme background",
        colour: "#d9e4fa",
        css: (c: string) => {
          const back = backdrop(c, "light");
          return `${theme("light")}{--bg:${back}}${theme("light")} .hm-sky{background:${back}!important;filter:none;opacity:1}`;
        },
      },
    ],
  },
  {
    name: "Fonts",
    options: [
      {
        key: "titles",
        label: "Titles",
        choices: {
          "DM Serif Display": "",
          "Playfair Display": headFont("Playfair Display", "serif"),
          Lora: headFont("Lora", "serif"),
          Inter: headFont("Inter"),
          Poppins: headFont("Poppins"),
          "Space Grotesk": headFont("Space Grotesk"),
        },
      },
      {
        key: "text",
        label: "All other text",
        choices: {
          Inter: "",
          Ubuntu: bodyFont("Ubuntu"),
          Poppins: bodyFont("Poppins"),
          "Nunito Sans": bodyFont("Nunito Sans"),
        },
      },
    ],
  },
];

const files: Record<string, string> = {
  "Playfair Display": "Playfair+Display:ital,wght@0,400;0,700;1,400;1,700",
  Lora: "Lora:ital,wght@0,400;0,700;1,400;1,700",
  Poppins: "Poppins:ital,wght@0,400;0,500;0,600;0,700;1,400",
  "Space Grotesk": "Space+Grotesk:wght@400;500;700",
  Ubuntu: "Ubuntu:ital,wght@0,400;0,500;0,700;1,400",
  "Nunito Sans": "Nunito+Sans:ital,wght@0,400;0,600;0,700;1,400",
};

// Only the fonts in use are fetched. This has to come first in a style sheet.
export function fontImports(options: Record<string, unknown> = {}) {
  const used = new Set([options.titles, options.text].map(String));
  return [...used]
    .filter((name) => Object.hasOwn(files, name))
    .map(
      (name) =>
        `@import url("https://fonts.googleapis.com/css2?family=${files[name]}&display=swap");`,
    )
    .join("");
}
