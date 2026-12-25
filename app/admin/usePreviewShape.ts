import { useEffect } from "react";
import { formatShape, parseShape, presets, type Shape } from "@/lib/shape";

// Inside a preview frame: click something marked data-drag="list:key" and drag
// its points to reshape it, or its corner to resize it. The editor beside the
// preview stores the result.
export function usePreviewShape(...lists: string[]) {
  const wanted = lists.join(",");
  useEffect(() => {
    if (!new URLSearchParams(location.search).has("drag")) return;
    const allowed = wanted.split(",");
    let id = ""; // the data-drag value of the chosen element
    let shape: Shape = { w: 0, h: 0, points: [] };
    let dragging = false;
    let frame = 0;
    // letting go of a drag also clicks the page, which must not close this
    let released = false;

    const node = (tag: string, name: string, text = "") => {
      const el = document.createElement(tag);
      el.className = name;
      el.textContent = text;
      return el;
    };
    const box = node("div", "cms-sh");
    const bar = node("div", "cms-sh-bar");
    const dots = node("div", "cms-sh-dots");
    const size = node("button", "cms-sh-size", "⤡");
    size.title = "Drag to resize";
    box.append(bar, dots, size);

    const target = () =>
      document.querySelector<HTMLElement>(`[data-drag="${CSS.escape(id)}"]`);
    const corners = (): Shape["points"] =>
      shape.points.length
        ? shape.points
        : [
            [0, 0],
            [100, 0],
            [100, 100],
            [0, 100],
          ];

    // shows the change at once; the editor's answer redraws the same thing
    const show = () => {
      const el = target();
      if (!el) return;
      const set = (flag: string, name: string, on: boolean, value: string) => {
        el.toggleAttribute(flag, on);
        el.style.setProperty(name, value);
      };
      el.setAttribute("data-shape", formatShape(shape));
      set("data-sw", "--sw", !!shape.w, `${shape.w}px`);
      set("data-sh", "--sh", !!shape.h, `${shape.h}px`);
      const outline = shape.points.map(([x, y]) => `${x}% ${y}%`).join(",");
      set("data-clip", "--clip", !!outline, `polygon(${outline})`);
    };
    const send = () => {
      const [list, key] = id.split(":");
      window.parent.postMessage(
        { type: "cms-shape", list, key, shape: formatShape(shape) },
        location.origin,
      );
    };

    // Follows the pointer until it is let go.
    const follow = (move: (e: PointerEvent) => void) => {
      dragging = true;
      const stop = () => {
        dragging = false;
        released = true;
        setTimeout(() => (released = false));
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", stop);
        draw();
        send();
      };
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", stop);
    };

    const dot = (x: number, y: number, name: string, label: string) => {
      const el = node("button", name);
      el.title = label;
      el.setAttribute("aria-label", label);
      el.style.left = `${x}%`;
      el.style.top = `${y}%`;
      dots.append(el);
      return el;
    };
    const drawDots = () => {
      dots.replaceChildren();
      const all = corners();
      all.forEach(([x, y], i) => {
        const [nx, ny] = all[(i + 1) % all.length];
        const add = dot(
          (x + nx) / 2,
          (y + ny) / 2,
          "cms-sh-add",
          "Add a point",
        );
        add.onpointerdown = (e) => {
          e.preventDefault();
          shape.points = [...all];
          shape.points.splice(i + 1, 0, [
            Math.round((x + nx) / 2),
            Math.round((y + ny) / 2),
          ]);
          show();
          drawDots();
          send();
        };
        const point = dot(x, y, "cms-sh-point", `Point ${i + 1}`);
        point.onpointerdown = (e) => {
          e.preventDefault();
          shape.points = all.map((p) => [...p] as [number, number]);
          follow((at) => {
            const r = box.getBoundingClientRect();
            const percent = (v: number) =>
              Math.min(100, Math.max(0, Math.round(v * 100)));
            shape.points[i] = [
              percent((at.clientX - r.left) / r.width),
              percent((at.clientY - r.top) / r.height),
            ];
            point.style.left = `${shape.points[i][0]}%`;
            point.style.top = `${shape.points[i][1]}%`;
            show();
          });
        };
        point.ondblclick = () => {
          if (all.length <= 3) return;
          shape.points = all.filter((_, n) => n !== i);
          show();
          drawDots();
          send();
        };
      });
    };
    const draw = () => {
      if (!dragging) drawDots();
    };

    size.onpointerdown = (e) => {
      e.preventDefault();
      const el = target();
      if (!el) return;
      const start = { x: e.clientX, y: e.clientY };
      const was = { w: el.offsetWidth, h: el.offsetHeight };
      follow((at) => {
        shape = parseShape(
          formatShape({
            ...shape,
            // centred things grow both ways, so follow twice as fast
            w: Math.max(40, was.w + 2 * (at.clientX - start.x)),
            h: Math.max(24, was.h + at.clientY - start.y),
          }),
        );
        show();
      });
    };

    const close = () => {
      id = "";
      cancelAnimationFrame(frame);
      box.remove();
    };
    // keeps the handles on the element as the page moves and redraws
    const place = () => {
      const el = target();
      if (!el) return close();
      const r = el.getBoundingClientRect();
      Object.assign(box.style, {
        left: `${r.left + window.scrollX}px`,
        top: `${r.top + window.scrollY}px`,
        width: `${r.width}px`,
        height: `${r.height}px`,
      });
      bar.classList.toggle("cms-sh-below", r.top < 150);
      frame = requestAnimationFrame(place);
    };
    const open = (next: string) => {
      close();
      id = next;
      shape = parseShape(target()?.getAttribute("data-shape"));
      document.body.append(box);
      drawDots();
      place();
    };

    for (const name of [...Object.keys(presets), "Usual size", "Done"]) {
      const button = node("button", "cms-sh-preset", name) as HTMLButtonElement;
      button.type = "button";
      button.onclick = () => {
        if (name === "Done") return close();
        if (name === "Usual size") shape = { ...shape, w: 0, h: 0 };
        else shape = { ...shape, points: presets[name].map((p) => [...p]) };
        show();
        drawDots();
        send();
      };
      bar.append(button);
    }

    const click = (e: MouseEvent) => {
      const at = e.target as Element;
      if (released || box.contains(at)) return;
      const hit = at.closest?.("[data-drag]")?.getAttribute("data-drag");
      // phones keep the usual shapes
      if (!hit || !allowed.includes(hit.split(":")[0]) || innerWidth < 721)
        return close();
      e.preventDefault();
      e.stopPropagation();
      open(hit);
    };
    document.addEventListener("click", click, true);
    return () => {
      document.removeEventListener("click", click, true);
      close();
    };
  }, [wanted]);
}
