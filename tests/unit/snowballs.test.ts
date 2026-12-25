import { expect, test } from "vitest";
import { drop, lift, type Ball, type Stack } from "../../lib/snowballs";

const ball = (id: number, x: number): Ball => ({
  id,
  x,
  y: 0,
  r: 10,
  grow: 10,
  fall: 0,
  angle: 0,
});
const ids = (stacks: Stack[]) => stacks.map((s) => s.map((b) => b.id));

test("balls stack up to three, and a fourth lies beside them", () => {
  let stacks: Stack[] = [];
  for (const id of [1, 2, 3, 4]) stacks = drop(stacks, ball(id, 100 + id), 800);
  expect(ids(stacks)).toEqual([[1, 2, 3], [4]]);
  expect(stacks[1][0].x - stacks[0][0].x).toBeGreaterThan(20);
  expect(ids(lift(stacks, 2))).toEqual([[1, 3], [4]]);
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
