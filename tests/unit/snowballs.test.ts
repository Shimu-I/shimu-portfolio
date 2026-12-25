import { expect, test } from "vitest";
import {
  clearSnow,
  drop,
  freshSnow,
  heapSnow,
  lift,
  snowAgain,
  snowHeight,
  topple,
  type Ball,
  type Stack,
} from "../../lib/snowballs";

const ball = (id: number, x: number): Ball => ({
  id,
  x,
  y: id * 20,
  r: 10,
  fall: 0,
  angle: 0,
  squash: 0,
});
const ids = (stacks: Stack[]) => stacks.map((s) => s.map((b) => b.id));

test("balls stack up to three, and a fourth makes them fall apart", () => {
  let stacks = drop([], ball(9, 130), 800);
  for (const id of [1, 2, 3]) stacks = drop(stacks, ball(id, 200 + id), 800);
  expect(ids(stacks)).toEqual([[9], [1, 2, 3]]);
  expect(ids(lift(stacks, 2))).toEqual([[9], [1, 3]]);
  stacks = drop(stacks, ball(4, 200), 800);
  stacks = topple(stacks, stacks[1], 800);
  expect(ids(stacks)).toEqual([[9], [1], [2], [3], [4]]);
  // every ball lies clear of the others
  const places = stacks.map((s) => s[0].to ?? s[0].x).sort((a, b) => a - b);
  places.slice(1).forEach((x, i) => expect(x - places[i]).toBeGreaterThan(20));
});

test("a far ball stays loose, and too many melt but snowmen stay", () => {
  let stacks = drop([], ball(1, 50), 2000);
  stacks = drop(stacks, ball(2, 50), 2000);
  for (let id = 3; id < 30; id++)
    stacks = drop(stacks, ball(id, id * 60), 2000);
  expect(stacks.flat()).toHaveLength(15);
  expect(ids(stacks)[0]).toEqual([1, 2]);
  expect(ids(stacks).at(-1)).toEqual([29]);
});

test("taken snow leaves a gap that fills up again", () => {
  const full = freshSnow(800, []);
  const snow = [...full];
  const before = snowHeight(snow, 400, 800);
  expect(clearSnow(snow, full, 380, 420, 800)).toBeGreaterThan(300);
  expect(snowHeight(snow, 400, 800)).toBeLessThan(3);
  expect(snowHeight(snow, 460, 800)).toBeGreaterThan(10);
  expect(clearSnow(snow, full, 380, 420, 800)).toBe(0);
  for (let i = 0; i < 100; i++) snowAgain(snow, full, [], 0.2, 800);
  expect(snowHeight(snow, 400, 800)).toBe(before);
  expect(snowAgain(snow, full, [], 0.2, 800)).toBe(false);
  // a melted ball leaves a low heap, which settles
  heapSnow(snow, full, 400, 200, 800);
  expect(snowHeight(snow, 400, 800)).toBeGreaterThan(before + 2);
  for (let i = 0; i < 100; i++) snowAgain(snow, full, [], 0.2, 800);
  expect(snowHeight(snow, 400, 800)).toBe(before);
});

test("a ball rolled against another one stays beside it", () => {
  const stacks = drop([], ball(1, 100), 800);
  expect(ids(drop(stacks, { ...ball(2, 105), y: 20 }, 800))).toEqual([
    [1],
    [2],
  ]);
});

test("the snow lies high in the corners but never over the footer's text", () => {
  const icons = { left: 1180, right: 1250, bottom: 16 };
  const open = freshSnow(1370, []);
  const snow = freshSnow(1370, [icons]);
  expect(snowHeight(open, 2, 1370)).toBeGreaterThan(60);
  expect(snowHeight(open, 1215, 1370)).toBeGreaterThan(35);
  for (let x = icons.left; x <= icons.right; x += 5)
    expect(snowHeight(snow, x, 1370)).toBeLessThan(16);
  expect(snowHeight(snow, 1360, 1370)).toBeGreaterThan(50);
});
