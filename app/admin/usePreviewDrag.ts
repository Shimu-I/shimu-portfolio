import { useEffect } from "react";

// Inside a preview frame, lets whatever is marked data-drag="list:key" be
// dragged onto another of the same list. The editor beside it does the move.
export function usePreviewDrag(...lists: string[]) {
  const wanted = lists.join(",");
  useEffect(() => {
    if (!new URLSearchParams(location.search).has("drag")) return;
    const allowed = wanted.split(",");
    let from: [string, string] | null = null;
    const spot = (target: EventTarget | null) => {
      const node = (target as Element | null)?.closest?.("[data-drag]");
      const [list, key] = node?.getAttribute("data-drag")?.split(":") ?? [];
      return node && allowed.includes(list) ? { node, list, key } : null;
    };
    const mark = () => {
      for (const node of Array.from(document.querySelectorAll("[data-drag]")))
        if (spot(node)) {
          node.setAttribute("draggable", "true");
          node.classList.add("cms-draggable");
        }
    };
    const start = (e: DragEvent) => {
      const at = spot(e.target);
      if (!at) return;
      from = [at.list, at.key];
      e.dataTransfer!.effectAllowed = "move";
      e.dataTransfer!.setData("text/plain", at.key);
    };
    const over = (e: DragEvent) => {
      if (spot(e.target)?.list === from?.[0]) e.preventDefault();
    };
    const drop = (e: DragEvent) => {
      const at = spot(e.target);
      if (at && from && at.list === from[0] && at.key !== from[1]) {
        e.preventDefault();
        window.parent.postMessage(
          { type: "cms-move", list: at.list, from: from[1], to: at.key },
          location.origin,
        );
      }
      from = null;
    };
    mark();
    const changes = new MutationObserver(mark);
    changes.observe(document.body, { childList: true, subtree: true });
    document.addEventListener("dragstart", start);
    document.addEventListener("dragover", over);
    document.addEventListener("drop", drop);
    return () => {
      changes.disconnect();
      document.removeEventListener("dragstart", start);
      document.removeEventListener("dragover", over);
      document.removeEventListener("drop", drop);
    };
  }, [wanted]);
}
