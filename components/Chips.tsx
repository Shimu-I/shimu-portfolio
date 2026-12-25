"use client";
import { useEffect, useRef, type ReactNode } from "react";

// How a chip loses its grip: it drops, catches itself crooked, climbs back.
// Each step is time, pixels down, degrees, and how it moves to the next step.
const steps: [number, number, number, string][] = [
  [0, 0, 0, "ease-in-out"],
  [0.06, 0, 1.5, "cubic-bezier(.6,0,.9,.5)"],
  [0.2, 26, 7, "ease-out"],
  [0.28, 19, 4, "ease-in"],
  [0.36, 26, 6.5, "ease-out"],
  [0.42, 23.5, 5.5, "ease-in"],
  [0.48, 26, 6, "linear"],
  [0.68, 26, 6, "cubic-bezier(.5,0,.3,1)"],
  [0.88, -3, -1, "ease-in-out"],
  [1, 0, 0, "linear"],
];

function slip(chip: Element, delay = 0) {
  // one already falling finishes first, even if the pointer has moved on
  if (chip.getAnimations().some((a) => a.id === "slip")) return;
  const row = Array.from(chip.parentElement!.children);
  // neighbours tilt opposite ways
  const way = row.indexOf(chip) % 2 ? -1 : 1;
  chip.animate(
    steps.map(([offset, y, turn, easing]) => ({
      offset,
      easing,
      transform: `translateY(${y}px) rotate(${turn * way}deg)`,
    })),
    { id: "slip", duration: 2200, delay },
  );
}

// The row of topic chips. They slip one after the other when the page has
// settled, and again when pointed at. Not in the admin, where they are dragged.
export default function Chips({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const row = ref.current!;
    if (
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      location.pathname.startsWith("/admin")
    )
      return;
    const all = Array.from(row.children);
    all.forEach((chip, i) => slip(chip, 1500 + i * 130));
    const point = (e: PointerEvent) => {
      const chip = (e.target as Element).closest("li");
      if (chip && !chip.contains(e.relatedTarget as Node | null)) slip(chip);
    };
    row.addEventListener("pointerover", point);
    return () => {
      row.removeEventListener("pointerover", point);
      for (const chip of all)
        for (const a of chip.getAnimations()) if (a.id === "slip") a.cancel();
    };
  }, []);
  return (
    <ul ref={ref} className="hm-focus">
      {children}
    </ul>
  );
}
