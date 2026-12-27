// Sizes and colours given to single pieces of text from the live preview.
// Each rule names a spot on the page; the words there may change.

import { isColor, readable } from "./design/colour";
import { cleanOptions, fontImports, optionsCss, type Options } from "./design";
import { looks } from "./design/looks";

export { readable };

// The look of one spot on one kind of screen. What is left out stays usual.
export type Look = {
  // width in percent of the space there is
  width?: number;
  // moved from its place, in pixels, and turned, in degrees
  x?: number;
  y?: number;
  turn?: number;
  // space inside and below, corners: in pixels
  pad?: number;
  below?: number;
  round?: number;
  // how solid it is, in percent
  solid?: number;
  weight?: number;
  back?: string;
  look?: string;
  size?: number;
  color?: string;
  // space above, in pixels
  top?: number;
  align?: "left" | "center" | "right";
  hide?: true;
};
export type Rule = {
  at: string;
  size: number;
  color: string;
  // on screens wider than a phone, and on phones
  wide?: Look;
  phone?: Look;
};
export type Styles = {
  rules: Rule[];
  // for the whole site: everywhere, on wider screens, and on phones
  site?: Options;
  wide?: Options;
  phone?: Options;
};

export const defaultStyles: Styles = { rules: [] };
export const smallest = 60;
export const largest = 180;
// pictures and boxes may need a bigger step on a small screen
export const freeSmallest = 40;
export const freeLargest = 200;

// Only paths of this shape reach the style sheet.
const spot =
  /^(#[A-Za-z][\w-]*|header\.hm-hero|footer|div\.nav-inner)( > [a-z][a-z0-9]*:nth-of-type\(\d{1,3}\))*$/;

const between = (n: number, low: number, high: number) =>
  Math.round(Math.min(high, Math.max(low, n)));

// The lowest and highest of each number.
export const limits = {
  size: [freeSmallest, freeLargest],
  width: [10, 100],
  x: [-300, 300],
  y: [-300, 300],
  turn: [-45, 45],
  pad: [0, 60],
  top: [-60, 160],
  below: [-60, 160],
  round: [0, 60],
  solid: [10, 100],
  weight: [300, 800],
} as const;
export type Amount = keyof typeof limits;

function cleanLook(input: unknown, size: number): Look | undefined {
  const p = (input ?? {}) as Record<string, unknown>;
  const look: Look = {};
  for (const key of Object.keys(limits) as Amount[])
    if (typeof p[key] === "number" && Number.isFinite(p[key]))
      look[key] = between(p[key], limits[key][0], limits[key][1]);
  if (look.size === size) delete look.size;
  if (isColor(p.back)) look.back = p.back;
  if (typeof p.look === "string" && Object.hasOwn(looks, p.look))
    look.look = p.look;
  if (isColor(p.color)) look.color = p.color;
  if (p.align === "left" || p.align === "center" || p.align === "right")
    look.align = p.align;
  if (p.hide === true) look.hide = true;
  return Object.keys(look).length ? look : undefined;
}

export function cleanStyles(input: unknown): { value: Styles } {
  const list = (input as Partial<Styles> | null)?.rules;
  const rules = new Map<string, Rule>();
  for (const r of Array.isArray(list) ? list.slice(0, 300) : []) {
    const at = String(r?.at ?? "");
    if (at.length > 300 || !spot.test(at)) continue;
    const size = between(Number(r.size) || 100, smallest, largest);
    const color = isColor(r.color) ? r.color : "";
    const wide = cleanLook(r.wide, size);
    const phone = cleanLook(r.phone, size);
    if (size === 100 && !color && !wide && !phone) rules.delete(at);
    else
      rules.set(at, {
        at,
        size,
        color,
        ...(wide && { wide }),
        ...(phone && { phone }),
      });
  }
  const styles: Styles = { rules: [...rules.values()] };
  for (const part of ["site", "wide", "phone"] as const) {
    const options = cleanOptions(part, (input as Styles | null)?.[part]);
    if (options) styles[part] = options;
  }
  return { value: styles };
}

function colorCss(at: string, color: string) {
  let css = "";
  for (const theme of ["dark", "light"] as const) {
    const c = readable(color, theme);
    const root = `:root[data-theme="${theme}"]`;
    css += `${root} ${at},${root} ${at} *{color:${c}!important;-webkit-text-fill-color:${c}!important}`;
  }
  return css;
}

function lookCss(at: string, part: Look | undefined, editing: boolean) {
  if (!part) return "";
  const { size, color, align, hide, look, back, x = 0, y = 0 } = part;
  let css = size ? `${at}{zoom:${size / 100}}` : "";
  if (look) css += looks[look](at);
  const set = (name: string, value: string | number | undefined, unit = "") => {
    if (value !== undefined) css += `${at}{${name}:${value}${unit}!important}`;
  };
  if (part.width !== undefined)
    css += `${at}{width:${part.width}%!important;max-width:100%!important;flex:0 0 auto!important;box-sizing:border-box!important}`;
  set("margin-top", part.top, "px");
  set("margin-bottom", part.below, "px");
  set("padding", part.pad, "px");
  set("border-radius", part.round, "px");
  set("text-align", align);
  set("background", back);
  if (x || y) set("translate", `${x}px ${y}px`);
  set("rotate", part.turn, "deg");
  if (part.weight) css += `${at},${at} *{font-weight:${part.weight}!important}`;
  if (!hide || !editing) set("opacity", part.solid && part.solid / 100);
  if (color) css += colorCss(at, color);
  // the editor still shows what is hidden, faintly, so it can be brought back
  if (hide)
    css += editing
      ? `${at}{opacity:.25!important}`
      : `${at}{display:none!important}`;
  return css;
}

// The width is the one where app/phone.css begins.
const screens = {
  wide: "(min-width:680.02px)",
  phone: "(max-width:680px)",
};

export function styleSheet(styles: Styles, editing = false) {
  let css =
    fontImports(styles.site) +
    optionsCss("site", styles.site) +
    styles.rules
      .map(
        ({ at, size, color }) =>
          (size === 100 ? "" : `${at}{zoom:${size / 100}}`) +
          (color ? colorCss(at, color) : ""),
      )
      .join("");
  for (const view of ["wide", "phone"] as const) {
    const own =
      optionsCss(view, styles[view]) +
      styles.rules.map((r) => lookCss(r.at, r[view], editing)).join("");
    if (own) css += `@media ${screens[view]}{${own}}`;
  }
  return css;
}
