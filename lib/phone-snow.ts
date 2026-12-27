import { drawFlakes } from "./flakes";
import type { Hero } from "./hero";

// The falling snow of a phone. Every flake is a small picture that the browser
// itself moves down the screen, so the snow stays smooth while the page is
// scrolling or busy, which a canvas drawn from a script does not. A tap makes a
// flake burst. Returns the function that takes the snow away.
export function phoneSnow(after: Element, settings: Hero["snow"]) {
  const { amount, smallest, largest, color, shapes } = settings;
  const pictures = drawFlakes(color).map((c) => c.toDataURL());
  const layer = document.createElement("div");
  layer.className = "hm-snow";
  layer.setAttribute("aria-hidden", "true");
  after.after(layer);
  const w = layer.clientWidth;
  const h = layer.clientHeight;
  const count = Math.round(amount * Math.min(1, (w * h) / 2000000));

  for (let i = 0; i < count; i++) {
    // a small screen gets smaller flakes
    const size = 0.75 * (smallest + Math.random() ** 2 * (largest - smallest));
    const flake = new Image(size, size);
    flake.src = pictures[shapes[Math.floor(Math.random() * shapes.length)]];
    layer.append(flake);
    // spread over the width, so that they never bunch up
    const x = ((i + Math.random()) / count) * w - size / 2;
    const sway = 8 + Math.random() * 14;
    const start = Math.random() * Math.PI * 2;
    const turn = (Math.random() - 0.5) * 300;
    const steps = 32;
    const seconds = (h + 2 * size) / (22 + size * 1.4);
    flake.animate(
      Array.from({ length: steps + 1 }, (_, n) => {
        const t = n / steps;
        const dx = Math.sin(start + t * Math.PI * 4) * sway;
        const y = t * (h + 2 * size) - size;
        return {
          transform: `translate3d(${(x + dx).toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${(turn * t).toFixed(2)}deg)`,
        };
      }),
      {
        duration: seconds * 1000,
        // already on its way when the page opens
        delay: -Math.random() * seconds * 1000,
        iterations: Infinity,
      },
    );
  }

  const tap = (e: MouseEvent) => {
    if (document.documentElement.dataset.snow === "off") return;
    if ((e.target as Element).closest?.("footer")) return;
    for (const flake of Array.from(layer.children)) {
      const b = flake.getBoundingClientRect();
      const far = Math.hypot(
        b.left + b.width / 2 - e.clientX,
        b.top + b.height / 2 - e.clientY,
      );
      if (far > 18 || flake.getAnimations().some((a) => a.id === "burst"))
        continue;
      flake.animate(
        [
          { opacity: 1, scale: 1 },
          { opacity: 0, scale: 2.4, offset: 0.04 },
          { opacity: 0, scale: 1, offset: 0.9 },
          { opacity: 1, scale: 1 },
        ],
        { id: "burst", duration: 10000 },
      );
      return;
    }
  };
  addEventListener("click", tap, true);
  return () => {
    removeEventListener("click", tap, true);
    layer.remove();
  };
}
