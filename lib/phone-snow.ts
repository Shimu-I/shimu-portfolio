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

  // It loosens into tiny sparkles of ice, which drift down and go out one by
  // one. The flake is back when it has fallen on for a while.
  const melt = (flake: HTMLElement, x: number, y: number) => {
    const duration = 8000;
    // it nearly stops falling while it melts
    const [fall] = flake.getAnimations();
    fall.updatePlaybackRate(0.25);
    setTimeout(() => fall.updatePlaybackRate(1), 1400);
    // the light theme already has a filter on its flakes
    const usual = getComputedStyle(flake).filter.replace("none", "");
    const blur = (px: number) => `${usual} blur(${px}px)`;
    flake.animate(
      [
        { opacity: 1, filter: blur(0) },
        { opacity: 0.9, filter: blur(0.3), offset: 0.04, easing: "ease-out" },
        { opacity: 0, filter: blur(1.5), offset: 0.15 },
        { opacity: 0, filter: blur(0), offset: 0.9 },
        { opacity: 1, filter: blur(0) },
      ],
      { id: "melt", duration },
    );
    // added to the fall, so that the flake grows where it is
    flake.animate(
      [
        { transform: "scale(1)" },
        { transform: "scale(1.12)", offset: 0.15 },
        { transform: "scale(1.12)", offset: 0.89 },
        { transform: "scale(1)", offset: 0.9 },
        { transform: "scale(1)" },
      ],
      { id: "melt", duration, composite: "add" },
    );

    const between = (a: number, b: number) => a + Math.random() * (b - a);
    const specks = 14;
    for (let i = 0; i < specks; i++) {
      const angle = (i / specks) * Math.PI * 2 + between(-0.2, 0.2);
      const dx = Math.cos(angle);
      const dy = Math.sin(angle);
      const from = flake.offsetWidth * between(0.12, 0.45);
      const far = between(6, 16);
      const size = between(1.3, 2.8);
      const speck = document.createElement("i");
      speck.className = "hm-dust";
      speck.style.width = speck.style.height = `${size}px`;
      speck.style.left = `${x + dx * from - size / 2}px`;
      speck.style.top = `${y + 5 + dy * from - size / 2}px`;
      layer.append(speck);
      speck.animate(
        [
          { opacity: 0, transform: "none", easing: "ease-out" },
          {
            opacity: 1,
            transform: `translate(${dx * far * 0.6}px, ${dy * far * 0.6}px)`,
            offset: 0.25,
            easing: "ease-in-out",
          },
          {
            opacity: 0.55,
            transform: `translate(${dx * far}px, ${dy * far + 12}px)`,
            offset: 0.6,
            easing: "ease-in",
          },
          {
            opacity: 0,
            transform: `translate(${dx * far + between(-6, 6)}px, ${dy * far + between(28, 48)}px) scale(0.4)`,
          },
        ],
        {
          duration: between(1900, 3000),
          delay: between(150, 500),
          fill: "both",
        },
      ).onfinish = () => speck.remove();
    }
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
