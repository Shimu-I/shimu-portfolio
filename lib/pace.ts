// The width where the site takes its phone layout (app/phone.css).
export const onPhone = () => matchMedia("(max-width: 680px)").matches;

// Calls draw for every frame of an endless animation. A phone gets 30 pictures
// a second, each two steps further: the same speed for half the work, which
// leaves room to answer taps. Returns the function that stops it.
export function everyFrame(draw: (steps: number) => void) {
  const steps = onPhone() ? 2 : 1;
  let last = 0;
  let frame = requestAnimationFrame(function next(now) {
    frame = requestAnimationFrame(next);
    if (steps === 2 && now - last < 30) return;
    last = now;
    draw(steps);
  });
  return () => cancelAnimationFrame(frame);
}

// A phone's address bar changes the height a little while scrolling. What
// floats on the screen should not be scattered anew for that.
export const sameScreen = (w: number, h: number, el: HTMLElement) =>
  w > 0 && el.clientWidth === w && Math.abs(el.clientHeight - h) < 150;
