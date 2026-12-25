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

export const boxHeight = 100; // of the drawing

// The snow nobody has touched, measured at even steps from the left edge to
// the right: a hill in each corner and a shallow, uneven middle.
const outline = [
  82, 60, 52, 45, 41, 42, 42, 40, 38, 35, 31, 27, 24, 22, 21, 20, 18, 16, 17,
  19, 19, 18, 18, 19, 21, 23, 24, 24, 23, 21, 18, 17, 17, 19, 18, 15, 15, 16,
  15, 14, 13, 13, 13, 14, 14, 15, 14, 14, 14, 13, 14, 14, 15, 15, 16, 19, 23,
  24, 25, 30, 30, 32, 34, 36, 38, 39, 37, 33, 32, 36, 41, 40, 41, 46, 51, 54,
  55, 57, 58, 59, 59,
];

// Something in the footer that the snow must not cover: from where to where,
// and how far above the bottom.
export type Obstacle = { left: number; right: number; bottom: number };

export function freshSnow(width: number, obstacles: Obstacle[]) {
  const heights = Array.from({ length: columns }, (_, i) => {
    const at = (i / (columns - 1)) * (outline.length - 1);
    const step = Math.min(outline.length - 2, Math.floor(at));
    const wanted =
      outline[step] + (outline[step + 1] - outline[step]) * (at - step);
    const x = (i / (columns - 1)) * width;
    return obstacles.reduce((height, o) => {
      // it slopes down towards what it has to keep clear of
      const away = Math.max(0, o.left - 8 - x, x - o.right - 8);
      return Math.min(height, Math.max(thin, o.bottom - 3 + away * 0.8));
    }, wanted);
  });
  // no sharp corners
  return heights.map((_, i) => {
    const near = heights.slice(Math.max(0, i - 2), i + 3);
    const mean = near.reduce((a, b) => a + b) / near.length;
    return Math.min(mean, heights[i] + 1);
  });
}

const column = (x: number, width: number) =>
  Math.min(columns - 1, Math.max(0, Math.round((x / width) * (columns - 1))));

export function snowHeight(snow: number[], x: number, width: number) {
  return snow[column(x, width)];
}

// Takes the snow between two places away and returns how much it was, in
// square px. What is left has soft edges.
export function clearSnow(
  snow: number[],
  full: number[],
  from: number,
  to: number,
  width: number,
) {
  const px = width / (columns - 1);
  const widest = 50;
  let taken = 0;
  const first = column(from - widest, width);
  const last = column(to + widest, width);
  for (let i = first; i <= last; i++) {
    // deep snow leaves a longer slope
    const edge = Math.min(widest, Math.max(9, full[i] * 0.7));
    const out = Math.max(0, from - i * px, i * px - to) / edge;
    const left = Math.max(thin, full[i] * Math.min(1, out) ** 2);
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
  full: number[],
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
    const top = full[i] + 4;
    if (snow[i] < top)
      snow[i] = Math.min(top, snow[i] + (amount / reach) * near ** 2);
  }
}

// New snow slowly covers what was cleared. Says whether anything changed.
export function snowAgain(
  snow: number[],
  full: number[],
  stacks: Stack[],
  amount: number,
  width: number,
) {
  let changed = false;
  for (let i = 0; i < columns; i++) {
    const x = (i / (columns - 1)) * width;
    const near = stacks.some((s) => Math.abs(s[0].x - x) < s[0].r + 2);
    const most = near ? Math.min(packed, full[i]) : full[i];
    // the hills grow faster, so that they are not behind for long
    const more = amount * Math.max(1, full[i] / 15);
    // a heap left by melted balls settles in the same way
    if (snow[i] > full[i]) snow[i] = Math.max(full[i], snow[i] - amount);
    else if (snow[i] < most) snow[i] = Math.min(most, snow[i] + more);
    else continue;
    changed = true;
  }
  return changed;
}

// the outline of the snow in a box as wide as the footer
export function snowPath(snow: number[], width: number) {
  const px = width / (columns - 1);
  let path = `M0 ${boxHeight}`;
  for (let i = 0; i < columns; i++) {
    const before = snow[Math.max(0, i - 1)];
    const after = snow[Math.min(columns - 1, i + 1)];
    const height = (before + 2 * snow[i] + after) / 4;
    path += `L${(i * px).toFixed(1)} ${(boxHeight - height).toFixed(1)}`;
  }
  return path + `V${boxHeight}z`;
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
