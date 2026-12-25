// Takes one entry out of a list and puts it where another one is.
export function reorder<T>(list: T[], from: number, to: number): T[] {
  const next = [...list];
  if (from >= 0 && from < list.length && to >= 0 && to < list.length)
    next.splice(to, 0, ...next.splice(from, 1));
  return next;
}
