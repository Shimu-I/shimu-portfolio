"use client";
import { useEffect } from "react";
import { styleSheet, type Rule } from "@/lib/styles";

// Names the spot an element sits in, from the nearest fixed landmark.
function pathTo(el: Element) {
  const steps: string[] = [];
  for (let at: Element | null = el; at; at = at.parentElement) {
    const root =
      at.id && /^[A-Za-z][\w-]*$/.test(at.id)
        ? `#${at.id}`
        : at.matches("header.hm-hero")
          ? "header.hm-hero"
          : at.matches("footer")
            ? "footer"
            : at.matches("div.nav-inner")
              ? "div.nav-inner"
              : "";
    if (root) return [root, ...steps].join(" > ");
    const tag = at.tagName;
    let n = 1;
    for (let s = at.previousElementSibling; s; s = s.previousElementSibling)
      if (s.tagName === tag) n++;
    steps.unshift(`${tag.toLowerCase()}:nth-of-type(${n})`);
  }
  return "";
}

// The words as the editor writes them: accented words between two stars.
const wordsOf = (node: Node): string =>
  node.nodeType === Node.TEXT_NODE
    ? (node.textContent ?? "")
    : Array.from(node.childNodes).map(wordsOf).join("");

// Inside a preview frame: while "Edit text" is on, a click picks the text
// under it and tells the editor beside the frame.
export default function TextTool() {
  useEffect(() => {
    if (window.parent === window) return;
    let on = false;
    let chosen: Element | null = null;
    const mark = (el: Element | null) => {
      chosen?.classList.remove("cms-picked");
      chosen = el;
      el?.classList.add("cms-picked");
    };
    const paint = (rules: Rule[]) => {
      let sheet = document.getElementById("cms-styles");
      if (!sheet) {
        sheet = document.createElement("style");
        sheet.id = "cms-styles";
        document.head.append(sheet);
      }
      sheet.textContent = styleSheet({ rules });
    };
    const listen = (e: MessageEvent) => {
      if (e.origin !== location.origin) return;
      if (e.data?.type === "cms-text-mode") {
        on = !!e.data.on;
        document.documentElement.toggleAttribute("data-text-edit", on);
        if (!on) mark(null);
      }
      if (e.data?.type === "cms-styles") paint(e.data.rules);
    };
    const click = (e: MouseEvent) => {
      if (!on) return;
      e.preventDefault();
      e.stopPropagation();
      let el = e.target as Element;
      // a word in a heading or a line of a paragraph: take the whole of it
      while (el.parentElement && getComputedStyle(el).display === "inline")
        el = el.parentElement;
      const words = wordsOf(el).trim();
      const at = pathTo(el);
      if (!words || !at || words.length > 600) return mark(null);
      mark(el);
      window.parent.postMessage(
        { type: "cms-text", at, words },
        location.origin,
      );
    };
    window.addEventListener("message", listen);
    window.addEventListener("click", click, true);
    window.parent.postMessage({ type: "cms-text-ready" }, location.origin);
    return () => {
      window.removeEventListener("message", listen);
      window.removeEventListener("click", click, true);
    };
  }, []);
  return null;
}
