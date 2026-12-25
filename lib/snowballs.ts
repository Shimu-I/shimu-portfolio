// The snow at the end of the Home footer: how high it lies, and the snowballs
// people roll out of it. Heights are in px above the bottom of the footer.

export type Ball = {
  id: number;
  x: number;
  y: number; // height of the middle
  r: number;
  grow: number; // the size it is growing to
  fall: number; // px per frame, downwards
  angle: number;
};
// Balls standing on each other, the lowest first.
export type Stack = Ball[];

export const maxStack = 3;
export const maxRadius = 13;
const maxBalls = 15;

// [how far along the footer, 0 to 1; height of the snow there]
const heights = [
  [0, 13],
  [0.05, 14],
  [0.2, 8],
  [0.35, 6],
  [0.62, 6.5],
  [0.76, 9],
  [0.89, 11],
  [0.95, 17],
  [1, 16],
];

export function snowHeight(at: number) {
  const t = Math.min(1, Math.max(0, at));
  const i = Math.max(
    1,
    heights.findIndex(([x]) => x >= t),
  );
  const [x0, h0] = heights[i - 1];
  const [x1, h1] = heights[i];
  const s = (t - x0) / (x1 - x0);
  return h0 + (h1 - h0) * s * s * (3 - 2 * s);
}

// the outline of the snow, in a 100 by 20 box
export const driftPath =
  "M0 20" +
  Array.from({ length: 101 }, (_, x) => {
    const y = 20 - snowHeight(x / 100);
    return `L${x} ${y.toFixed(2)}`;
  }).join("") +
  "V20z";

// Where each ball of a stack comes to rest. They sink into each other a bit.
export function restingHeights(stack: Stack, width: number) {
  let top = snowHeight(stack[0].x / width) - 3;
  return stack.map((b) => {
    const y = top + b.r;
    top = y + b.r * 0.8;
    return y;
  });
}

// Puts a ball down: on the nearest stack within reach that has room, or else
// on the snow, next to any full stack.
export function drop(stacks: Stack[], ball: Ball, width: number): Stack[] {
  const gap = (s: Stack) => Math.abs(s[0].x - ball.x);
  const near = stacks
    .filter((s) => gap(s) < s[0].r + ball.r)
    .sort((a, b) => gap(a) - gap(b));
  const open = near.find((s) => s.length < maxStack);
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

// Takes one ball out of its stack; the ones above it come down.
export const lift = (stacks: Stack[], id: number) =>
  stacks.map((s) => s.filter((b) => b.id !== id)).filter((s) => s.length > 0);
