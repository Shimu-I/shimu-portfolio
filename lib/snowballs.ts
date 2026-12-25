// The snow at the end of the Home footer: how high it lies, and the snowballs
// people roll out of it. Heights are in px above the bottom of the footer.

export type Ball = {
  id: number;
  x: number;
  y: number; // height of the middle
  r: number;
  fall: number; // px per frame, downwards
  angle: number;
  squash: number; // 1 right after landing, then back to 0
  to?: number; // where it is tumbling to
  melting?: boolean; // it blends into the snow once it lies still
};
// Balls standing on each other, the lowest first.
export type Stack = Ball[];

export const maxStack = 3;
export const maxRadius = 13;
const maxBalls = 15;

// The snow is a row of columns, spread over the width of the footer.
export const columns = 320;
const thin = 2; // what stays behind where snow was taken away
const packed = 5; // no deeper than this around a ball

// how high the snow lies when nobody has touched it: gentle waves
const untouched = Array.from({ length: columns }, (_, i) => {
  const t = i / (columns - 1);
  return 13.5 + 1.3 * Math.sin(t * 9 + 1) + 0.9 * Math.sin(t * 22 + 2);
});
export const freshSnow = () => [...untouched];

const column = (x: number, width: number) =>
  Math.min(columns - 1, Math.max(0, Math.round((x / width) * (columns - 1))));

export function snowHeight(snow: number[], x: number, width: number) {
  return snow[column(x, width)];
}

// Takes the snow between two places away and returns how much it was, in
// square px. What is left has soft edges.
export function clearSnow(
  snow: number[],
  from: number,
  to: number,
  width: number,
) {
  const px = width / (columns - 1);
  const edge = 9;
  let taken = 0;
  const first = column(from - edge, width);
  const last = column(to + edge, width);
  for (let i = first; i <= last; i++) {
    const out = Math.max(0, from - i * px, i * px - to) / edge;
    const left = Math.max(thin, untouched[i] * Math.min(1, out) ** 2);
    if (snow[i] > left) {
      taken += (snow[i] - left) * px;
      snow[i] = left;
    }
  }
  return taken;
}

// Spreads some snow, in square px, into a soft heap around a place.
export function heapSnow(
  snow: number[],
  x: number,
  amount: number,
  width: number,
) {
  const px = width / (columns - 1);
  const reach = 26;
  const last = column(x + reach, width);
  for (let i = column(x - reach, width); i <= last; i++) {
    const near = Math.cos(
      (Math.min(1, Math.abs(i * px - x) / reach) * Math.PI) / 2,
    );
    const top = Math.min(19, untouched[i] + 4);
    if (snow[i] < top)
      snow[i] = Math.min(top, snow[i] + (amount / reach) * near ** 2);
  }
}

// New snow slowly covers what was cleared. Says whether anything changed.
export function snowAgain(
  snow: number[],
  stacks: Stack[],
  amount: number,
  width: number,
) {
  let changed = false;
  for (let i = 0; i < columns; i++) {
    const x = (i / (columns - 1)) * width;
    const near = stacks.some((s) => Math.abs(s[0].x - x) < s[0].r + 2);
    const full = near ? Math.min(packed, untouched[i]) : untouched[i];
    // a heap left by melted balls settles in the same way
    if (snow[i] > untouched[i])
      snow[i] = Math.max(untouched[i], snow[i] - amount);
    else if (snow[i] < full) snow[i] = Math.min(full, snow[i] + amount);
    else continue;
    changed = true;
  }
  return changed;
}

// the outline of the snow in a box as wide as the footer and 20 high
export function snowPath(snow: number[], width: number) {
  const px = width / (columns - 1);
  let path = "M0 20";
  for (let i = 0; i < columns; i++) {
    const before = snow[Math.max(0, i - 1)];
    const after = snow[Math.min(columns - 1, i + 1)];
    const height = (before + 2 * snow[i] + after) / 4;
    path += `L${(i * px).toFixed(1)} ${(20 - height).toFixed(1)}`;
  }
  return path + "V20z";
}

// A slightly lumpy circle with radius 1; every ball has its own.
export function lump(id: number) {
  const points = Array.from({ length: 40 }, (_, i) => {
    const a = (i * Math.PI) / 20;
    const r =
      1 + 0.035 * Math.sin(3 * a + id) + 0.025 * Math.sin(5 * a + 2 * id);
    return `${(r * Math.cos(a)).toFixed(3)} ${(r * Math.sin(a)).toFixed(3)}`;
  });
  return `M${points.join("L")}z`;
}

// Where each ball of a stack comes to rest. They sink into each other a bit.
export function restingHeights(stack: Stack, ground: number) {
  let top = ground - 2;
  return stack.map((b) => {
    const y = top + b.r;
    top = y + b.r * 0.75;
    return y;
  });
}

// Puts a ball down: on the nearest stack under it, or else on the snow, next
// to anything in the way. One ball too many is allowed: it brings the stack
// down (see topple).
export function drop(stacks: Stack[], ball: Ball, width: number): Stack[] {
  const gap = (s: Stack) => Math.abs(s[0].x - ball.x);
  const near = stacks
    .filter((s) => gap(s) < s[0].r + ball.r)
    .sort((a, b) => gap(a) - gap(b));
  const open = near.find(
    (s) => s.length <= maxStack && ball.y > s[0].y + s[0].r * 0.6,
  );
  if (open)
    return stacks.map((s) => (s === open ? [...s, { ...ball, x: s[0].x }] : s));
  let x = ball.x;
  if (near[0]) {
    const base = near[0][0];
    const away = base.r + ball.r + 3;
    const side = x < base.x ? -1 : 1;
    x = base.x + side * away;
    if (x < ball.r || x > width - ball.r) x = base.x - side * away;
  }
  const next = [...stacks, [{ ...ball, x }]];
  // too many: the oldest loose ball melts, never a snowman
  const loose = next.findIndex((s) => s.length === 1);
  return next.flat().length > maxBalls && loose < next.length - 1
    ? next.filter((_, i) => i !== loose)
    : next;
}

// The stack falls apart: every ball gets a place of its own on the snow, to
// the left and right in turn, clear of the other balls, and melts there.
export function topple(stacks: Stack[], fallen: Stack, width: number): Stack[] {
  const rest = stacks.filter((s) => s !== fallen);
  const taken = rest.map((s) => ({ x: s[0].x, r: s[0].r }));
  const middle = fallen[0].x;
  const loose = fallen.map((b, i): Stack => {
    const free = (x: number) =>
      x >= b.r &&
      x <= width - b.r &&
      taken.every((t) => Math.abs(t.x - x) > t.r + b.r + 3);
    let to = middle;
    for (let away = 16; away < width; away += 4) {
      const side = i % 2 ? 1 : -1;
      const place = [middle + side * away, middle - side * away].find(free);
      if (place === undefined) continue;
      to = place;
      break;
    }
    taken.push({ x: to, r: b.r });
    return [{ ...b, to, fall: -1.5 - i * 0.6, melting: true }];
  });
  return [...rest, ...loose];
}

// Takes one ball out of its stack; the ones above it come down.
export const lift = (stacks: Stack[], id: number) =>
  stacks.map((s) => s.filter((b) => b.id !== id)).filter((s) => s.length > 0);
