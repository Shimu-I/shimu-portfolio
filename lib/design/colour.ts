const parts = (color: string) =>
  [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));

export const isColor = (c: unknown): c is string =>
  typeof c === "string" && /^#[0-9a-f]{6}$/i.test(c);

// how bright a colour looks, from 0 to 1
function light(rgb: number[]) {
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// The colour, moved towards white or black until its brightness will do.
function moved(color: string, towards: 0 | 255, fine: (l: number) => boolean) {
  let rgb = parts(color);
  for (let i = 0; i < 20 && !fine(light(rgb)); i++)
    rgb = rgb.map((v) => Math.round(v + (towards - v) * 0.15));
  return "#" + rgb.map((v) => v.toString(16).padStart(2, "0")).join("");
}

// A text colour that can be read in the theme.
export const readable = (color: string, theme: "dark" | "light") =>
  theme === "dark"
    ? moved(color, 255, (l) => l >= 0.2)
    : moved(color, 0, (l) => l <= 0.18);

// A page colour the theme's own text can be read on.
export const backdrop = (color: string, theme: "dark" | "light") =>
  theme === "dark"
    ? moved(color, 0, (l) => l <= 0.03)
    : moved(color, 255, (l) => l >= 0.6);

// A colour white words can be read on.
export const underWhite = (color: string) => moved(color, 0, (l) => l <= 0.22);
