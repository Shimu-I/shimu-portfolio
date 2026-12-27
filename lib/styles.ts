// Sizes and colours given to single pieces of text from the live preview.
// Each rule names a spot on the page; the words there may change.

// What is different on a phone only. Anything left out follows the computer.
export type PhoneLook = {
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
  phone?: PhoneLook;
};
export type Styles = { rules: Rule[] };

export const defaultStyles: Styles = { rules: [] };
export const smallest = 60;
export const largest = 180;
// pictures and boxes may need a bigger step on a small screen
export const phoneSmallest = 40;
export const phoneLargest = 200;

// Only paths of this shape reach the style sheet.
const spot =
  /^(#[A-Za-z][\w-]*|header\.hm-hero|footer|div\.nav-inner)( > [a-z][a-z0-9]*:nth-of-type\(\d{1,3}\))*$/;

const between = (n: number, low: number, high: number) =>
  Math.round(Math.min(high, Math.max(low, n)));
const isColor = (c: unknown): c is string =>
  typeof c === "string" && /^#[0-9a-f]{6}$/i.test(c);

function cleanPhone(input: unknown, size: number): PhoneLook | undefined {
  const p = (input ?? {}) as Record<string, unknown>;
  const look: PhoneLook = {};
  if (Number.isFinite(p.size)) {
    const own = between(p.size as number, phoneSmallest, phoneLargest);
    if (own !== size) look.size = own;
  }
  if (isColor(p.color)) look.color = p.color;
  if (Number.isFinite(p.top)) look.top = between(p.top as number, -60, 160);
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
    const phone = cleanPhone(r.phone, size);
    if (size === 100 && !color && !phone) rules.delete(at);
    else rules.set(at, { at, size, color, ...(phone && { phone }) });
  }
  return { value: { rules: [...rules.values()] } };
}

const parts = (color: string) =>
  [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));

// how bright a colour looks, from 0 to 1
function light(rgb: number[]) {
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// The chosen colour, moved towards white or black until it can be read.
export function readable(color: string, theme: "dark" | "light") {
  let rgb = parts(color);
  const fine = () =>
    theme === "dark" ? light(rgb) >= 0.2 : light(rgb) <= 0.18;
  const towards = theme === "dark" ? 255 : 0;
  for (let i = 0; i < 20 && !fine(); i++)
    rgb = rgb.map((v) => Math.round(v + (towards - v) * 0.15));
  return "#" + rgb.map((v) => v.toString(16).padStart(2, "0")).join("");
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

function phoneCss({ at, phone }: Rule, editing: boolean) {
  if (!phone) return "";
  const { size, color, top, align, hide } = phone;
  let css = size ? `${at}{zoom:${size / 100}}` : "";
  if (top !== undefined) css += `${at}{margin-top:${top}px!important}`;
  if (align) css += `${at}{text-align:${align}!important}`;
  if (color) css += colorCss(at, color);
  // the editor still shows what is hidden, faintly, so it can be brought back
  if (hide)
    css += editing
      ? `${at}{opacity:.25!important}`
      : `${at}{display:none!important}`;
  return css;
}

// The width is the one where app/phone.css begins.
export function styleSheet({ rules }: Styles, editing = false) {
  const all = rules
    .map(
      ({ at, size, color }) =>
        (size === 100 ? "" : `${at}{zoom:${size / 100}}`) +
        (color ? colorCss(at, color) : ""),
    )
    .join("");
  const phone = rules.map((r) => phoneCss(r, editing)).join("");
  return all + (phone && `@media (max-width:680px){${phone}}`);
}
