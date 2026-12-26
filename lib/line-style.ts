// A paragraph or bullet point can carry its own look, written at its start:
// "{big bold pink} Words" or "- {italic} Words". The admin's buttons write it.
export const lineSizes = ["small", "big"] as const;
export const lineStyles = ["bold", "italic"] as const;
export const lineColours = [
  "blue",
  "teal",
  "purple",
  "pink",
  "green",
  "orange",
] as const;

const known: readonly string[] = [...lineSizes, ...lineStyles, ...lineColours];
const tag = /^\{([a-z ]+)\}\s*/;

// The look of a line and its words; braces with other words are just words.
export function styledLine(line: string): { look: string[]; text: string } {
  const found = tag.exec(line);
  const look = found?.[1].split(" ").filter(Boolean) ?? [];
  return found && look.length && look.every((w) => known.includes(w))
    ? { look, text: line.slice(found[0].length) }
    : { look: [], text: line };
}

export type Change =
  | (typeof lineSizes)[number]
  | (typeof lineStyles)[number]
  | (typeof lineColours)[number]
  | "normal size"
  | "usual colour"
  | "clear";

function changed(look: string[], change: Change, on: boolean): string[] {
  const without = (list: readonly string[]) =>
    look.filter((w) => !list.includes(w));
  const is = (list: readonly string[]) => list.includes(change);
  if (change === "clear") return [];
  if (change === "normal size") return without(lineSizes);
  if (change === "usual colour") return without(lineColours);
  if (is(lineSizes)) return [...without(lineSizes), change];
  if (is(lineColours)) return [...without(lineColours), change];
  return on ? [...without([change]), change] : without([change]);
}

// Gives every line touched by the selection the new look. Bold and Italic
// switch off when the first of those lines already has them.
export function restyle(
  text: string,
  from: number,
  to: number,
  change: Change,
): { text: string; from: number; to: number } {
  const start = text.lastIndexOf("\n", from - 1) + 1;
  // a selection ending just after a line break leaves the next line alone
  const last = to > from && text[to - 1] === "\n" ? to - 1 : to;
  const next = text.indexOf("\n", last);
  const end = next < 0 ? text.length : next;
  let on: boolean | undefined;
  const lines = text
    .slice(start, end)
    .split("\n")
    .map((line) => {
      const [, marker, rest] = /^(\s*(?:[-•]\s*)?)(.*)$/.exec(line)!;
      const { look, text: words } = styledLine(rest);
      if (!words.trim()) return line;
      on ??= !look.includes(change);
      const now = changed(look, change, on);
      return marker + (now.length ? `{${now.join(" ")}} ` : "") + words;
    })
    .join("\n");
  return {
    text: text.slice(0, start) + lines + text.slice(end),
    from: start,
    to: start + lines.length,
  };
}
