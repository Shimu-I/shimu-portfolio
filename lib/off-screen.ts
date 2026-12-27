// Marks an element while it is out of sight, so that the animations in it
// stand still (globals.css) and leave the phone free to answer taps.
export function restOffScreen(el: Element) {
  const seen = new IntersectionObserver(
    ([entry]) => el.classList.toggle("off-screen", !entry.isIntersecting),
    { rootMargin: "100px" },
  );
  seen.observe(el);
  return () => seen.disconnect();
}
