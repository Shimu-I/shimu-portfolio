import { drawFlakes } from "./flakes";
import type { Hero } from "./hero";

// The falling snow of a phone. Every flake is a small picture that the browser
// itself moves down the screen, so the snow stays smooth while the page is
// scrolling or busy, which a canvas drawn from a script does not. A tap makes a
// flake melt. Returns the function that takes the snow away.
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

  // It softens and shrinks into a drop of water, which runs down and dries up.
  // The flake is back when it has fallen on for a while.
  const melt = (flake: Element, x: number, y: number) => {
    flake.animate(
      [
        { opacity: 1, filter: "blur(0)", easing: "ease-in-out" },
        { opacity: 0.75, filter: "blur(0.6px)", offset: 0.06 },
        { opacity: 0, filter: "blur(2px)", offset: 0.14 },
        { opacity: 0, filter: "blur(0)", offset: 0.88 },
        { opacity: 1, filter: "blur(0)" },
      ],
      { id: "melt", duration: 10000 },
    );
    // added to the fall, so that the flake shrinks where it is
    flake.animate(
      [
        { transform: "scale(1)", easing: "ease-in-out" },
        { transform: "scale(0.72)", offset: 0.06 },
        { transform: "scale(0.25)", offset: 0.14 },
        { transform: "scale(1)", offset: 0.88 },
        { transform: "scale(1)" },
      ],
      { id: "melt", duration: 10000, composite: "add" },
    );
    const drop = document.createElement("i");
    drop.className = "hm-drop";
    drop.style.left = `${x}px`;
    drop.style.top = `${y}px`;
    layer.append(drop);
    drop.animate(
      [
        { opacity: 0, transform: "translateY(4px) scale(0.2)" },
        {
          opacity: 0.9,
          transform: "translateY(20px) scale(1)",
          offset: 0.45,
          easing: "ease-in",
        },
        { opacity: 0, transform: "translateY(88px) scale(0.7, 1.25)" },
      ],
      { duration: 2400, delay: 350, fill: "both", easing: "ease-out" },
    ).onfinish = () => drop.remove();
  };

  const tap = (e: MouseEvent) => {
    if (document.documentElement.dataset.snow === "off") return;
    if ((e.target as Element).closest?.("footer")) return;
    for (const flake of Array.from(layer.querySelectorAll("img"))) {
      const b = flake.getBoundingClientRect();
      const far = Math.hypot(
        b.left + b.width / 2 - e.clientX,
        b.top + b.height / 2 - e.clientY,
      );
      if (far > 24 || flake.getAnimations().some((a) => a.id === "melt"))
        continue;
      melt(flake, b.left + b.width / 2, b.top + b.height / 2);
      return;
    }
  };
  addEventListener("click", tap, true);
  return () => {
    removeEventListener("click", tap, true);
    layer.remove();
  };
}
