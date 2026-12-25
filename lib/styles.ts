// Sizes and colours given to single pieces of text from the live preview.
// Each rule names a spot on the page; the words there may change.

export type Rule = { at: string; size: number; color: string };
export type Styles = { rules: Rule[] };

export const defaultStyles: Styles = { rules: [] };
export const smallest = 60;
export const largest = 180;

// Only paths of this shape reach the style sheet.
const spot =
  /^(#[A-Za-z][\w-]*|header\.hm-hero|footer|div\.nav-inner)( > [a-z][a-z0-9]*:nth-of-type\(\d{1,3}\))*$/;

export function cleanStyles(input: unknown): { value: Styles } {
  const list = (input as Partial<Styles> | null)?.rules;
  const rules = new Map<string, Rule>();
  for (const r of Array.isArray(list) ? list.slice(0, 300) : []) {
    const at = String(r?.at ?? "");
    if (at.length > 300 || !spot.test(at)) continue;
    const size = Math.round(
      Math.min(largest, Math.max(smallest, Number(r.size) || 100)),
    );
    const color = /^#[0-9a-f]{6}$/i.test(String(r.color)) ? r.color : "";
    if (size === 100 && !color) rules.delete(at);
    else rules.set(at, { at, size, color });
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

export function styleSheet({ rules }: Styles) {
  return rules
    .map(({ at, size, color }) => {
      let css = size === 100 ? "" : `${at}{zoom:${size / 100}}`;
      if (color)
        for (const theme of ["dark", "light"] as const) {
          const c = readable(color, theme);
          const root = `:root[data-theme="${theme}"]`;
          css += `${root} ${at},${root} ${at} *{color:${c}!important;-webkit-text-fill-color:${c}!important}`;
        }
      return css;
    })
    .join("");
}
