import { expect, test } from "vitest";
import {
  clearSnow,
  drop,
  footing,
  freshSnow,
  heapSnow,
  lift,
  snowAgain,
  snowHeight,
  topple,
  wait,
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
  for (let i = 0; i < 100; i++) snowAgain(snow, full, 0.2);
  expect(snowHeight(snow, 400, 800)).toBe(before);
  expect(snowAgain(snow, full, 0.2)).toBe(false);
  // a melted ball leaves a low heap, which settles
  heapSnow(snow, full, 400, 200, 800);
  expect(snowHeight(snow, 400, 800)).toBeGreaterThan(before + 2);
  for (let i = 0; i < 100; i++) snowAgain(snow, full, 0.2);
  expect(snowHeight(snow, 400, 800)).toBe(before);
});

test("a ball rolled against another one stays beside it", () => {
  const stacks = drop([], ball(1, 100), 800);
  expect(ids(drop(stacks, { ...ball(2, 105), y: 20 }, 800))).toEqual([
    [1],
    [2],
  ]);
});

test("a ball carried by a finger lands on the one it is let go over", () => {
  const stacks = drop([], ball(1, 100), 800);
  const low = { ...ball(2, 105), y: 5 };
  expect(ids(drop(stacks, low, 800, true))).toEqual([[1, 2]]);
});

test("the snow is one thick layer from side to side, under the footer's text", () => {
  const icons = { left: 1180, right: 1250, bottom: 42 };
  const snow = freshSnow(1370, [icons]);
  const at = (x: number) => snowHeight(snow, x, 1370);
  for (let x = 0; x <= 1370; x += 10) {
    expect(at(x)).toBeGreaterThan(20);
    expect(at(x)).toBeLessThan(41);
  }
  // where there is less room, all of it is thinner
  const low = freshSnow(1370, [{ ...icons, bottom: 20 }]);
  expect(Math.max(...low)).toBeLessThan(20);
  expect(snowHeight(low, 1100, 1370)).toBeGreaterThan(12);
});

test("brushing takes only the top, and snow covers the foot of a snowman", () => {
  const full = freshSnow(800, []);
  const snow = [...full];
  clearSnow(snow, full, 380, 420, 800, 0.6);
  expect(snowHeight(snow, 400, 800)).toBeCloseTo(
    snowHeight(full, 400, 800) * 0.6,
  );
  const stack = [ball(1, 400), ball(2, 400)];
  expect(footing(stack, 2)).toBe(2);
  expect(footing(stack, 7)).toBe(2); // covered
  expect(footing(stack, 40)).toBe(34); // comes up, 6 px in the snow
  expect(footing(stack, 10)).toBe(10); // cleared: he comes down
});

test("a ball left alone melts after ten seconds, a snowman stays", () => {
  let stacks: Stack[] = [[ball(1, 100)], [ball(2, 300), ball(3, 300)]];
  expect(wait(stacks, 9)).toBe(false);
  expect(wait(stacks, 2)).toBe(true);
  expect(stacks.map((s) => !!s[0].melting)).toEqual([true, false]);
  // a ball put on it in time saves it
  stacks = drop(stacks, ball(4, 100), 800);
  expect(ids(stacks)).toEqual([
    [1, 4],
    [2, 3],
  ]);
  expect(wait(stacks, 20)).toBe(false);
  expect(stacks[0][0].melting).toBe(false);
  // once alone again, it has the full time
  stacks = lift(stacks, 4);
  expect(wait(stacks, 9)).toBe(false);
});
