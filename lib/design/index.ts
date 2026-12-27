// Everything that can be set for the whole site on the admin's Design page.
import { isColor } from "./colour";
import type { Group, Options } from "./option";
import { phone, phoneLayouts } from "./phone";
import { fontImports, site } from "./site";
import { wide, wideLayouts } from "./wide";

export type { Group, Option, Options } from "./option";
export { fontImports };

// "site" is the same everywhere; the other two are for their own screens.
export type View = "wide" | "phone";
export const groups: Record<View | "site", Group[]> = { wide, phone, site };
export const layouts: Record<View, Record<string, Options>> = {
  wide: wideLayouts,
  phone: phoneLayouts,
};

const optionsOf = (part: View | "site") =>
  groups[part].flatMap((g) => g.options);

export function cleanOptions(
  part: View | "site",
  input: unknown,
): Options | undefined {
  const typed = (input ?? {}) as Record<string, unknown>;
  const kept: Options = {};
  for (const o of optionsOf(part)) {
    const v = Object.hasOwn(typed, o.key) ? typed[o.key] : undefined;
    if ("choices" in o) {
      if (typeof v === "string" && Object.hasOwn(o.choices, v) && o.choices[v])
        kept[o.key] = v;
    } else if ("colour" in o) {
      if (isColor(v) && v !== o.colour) kept[o.key] = v;
    } else if (typeof v === "number" && Number.isFinite(v)) {
      const n = Math.round(Math.min(o.max, Math.max(o.min, v)));
      if (n !== o.usual) kept[o.key] = n;
    }
  }
  return Object.keys(kept).length ? kept : undefined;
}

export const optionsCss = (part: View | "site", options: Options = {}) =>
  optionsOf(part)
    .map((o) => {
      const v = options[o.key];
      if (v === undefined) return "";
      if ("choices" in o) return o.choices[v];
      return "colour" in o ? o.css(String(v)) : o.css(Number(v));
    })
    .join("");
