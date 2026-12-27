import type { PhoneLook } from "@/lib/styles";

type Grip = [
  name: string,
  title: string,
  // what a drag of so many pixels does
  drag: (dx: number, dy: number, was: Start) => PhoneLook,
];
type Start = PhoneLook & { boxWidth: number; room: number; zoom: number };

const grips: Grip[] = [
  [
    "move",
    "Drag to move",
    (dx, dy, was) => ({
      x: Math.round((was.x ?? 0) + dx / was.zoom),
      y: Math.round((was.y ?? 0) + dy / was.zoom),
    }),
  ],
  [
    "wide",
    "Drag to change the width",
    // centred things grow both ways, so follow twice as fast
    (dx, _, was) => ({
      width: Math.round(((was.boxWidth - 2 * dx) / was.room) * 100),
    }),
  ],
  [
    "size",
    "Drag to make it bigger or smaller",
    (dx, dy, was) => ({
      size: Math.round(
        (was.size ?? 100) * (1 + Math.max(dx, dy) / Math.max(40, was.boxWidth)),
      ),
    }),
  ],
];

// The handles around the picked part of the page, inside the phone preview.
export function makeGrips(onDrag: (part: PhoneLook) => void) {
  const frame = document.createElement("div");
  frame.className = "cms-grips";
  let el: Element | null = null;
  let look: () => PhoneLook = () => ({});
  let next = 0;

  for (const [name, title, drag] of grips) {
    const grip = document.createElement("button");
    grip.className = `cms-grip-${name}`;
    grip.title = title;
    grip.onpointerdown = (e) => {
      if (!el) return;
      e.preventDefault();
      grip.setPointerCapture(e.pointerId);
      const zoom = (el as { currentCSSZoom?: number }).currentCSSZoom ?? 1;
      const was: Start = {
        ...look(),
        zoom,
        boxWidth: el.getBoundingClientRect().width,
        room: el.parentElement?.getBoundingClientRect().width || innerWidth,
      };
      grip.onpointermove = (at) =>
        onDrag(drag(at.clientX - e.clientX, at.clientY - e.clientY, was));
      grip.onpointerup = grip.onpointercancel = () =>
        (grip.onpointermove = null);
    };
    frame.append(grip);
  }

  // stays on the part as the page moves and is redrawn
  const place = () => {
    if (!el?.isConnected) return hide();
    const r = el.getBoundingClientRect();
    Object.assign(frame.style, {
      left: `${r.left}px`,
      top: `${r.top}px`,
      width: `${r.width}px`,
      height: `${r.height}px`,
    });
    next = requestAnimationFrame(place);
  };
  const hide = () => {
    el = null;
    cancelAnimationFrame(next);
    frame.remove();
  };
  return {
    frame,
    hide,
    show(part: Element, lookOf: () => PhoneLook) {
      hide();
      el = part;
      look = lookOf;
      document.body.append(frame);
      place();
    },
  };
}
