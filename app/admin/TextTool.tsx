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

// What to call it in the editor.
function kindOf(el: Element) {
  if (el.matches("img, svg, canvas, picture, video")) return "Picture";
  if (el.matches("a, button")) return "Button";
  if (el.matches("h1, h2, h3, h4, h5, h6")) return "Heading";
  if (el.matches("input, textarea, select")) return "Box to fill in";
  if (el.matches("p")) return "Text";
  // an icon beside the words does not make it a box
  const inline = Array.from(el.children).every(
    (c) =>
      !wordsOf(c).trim() || getComputedStyle(c).display.startsWith("inline"),
  );
  return inline && wordsOf(el).trim() ? "Text" : "Box";
}

// Inside a preview frame: while editing is on, a click picks what is under it
// and tells the editor beside the frame. "Edit text" picks words only; the
// phone view picks anything.
export default function TextTool() {
  useEffect(() => {
    if (window.parent === window) return;
    let on = false;
    let phone = false;
    let rules: Rule[] | null = null;
    let chosen: Element | null = null;
    const mark = (el: Element | null) => {
      chosen?.classList.remove("cms-picked");
      chosen = el;
      el?.classList.add("cms-picked");
    };
    const paint = () => {
      if (!rules) return;
      let sheet = document.getElementById("cms-styles");
      if (!sheet) {
        sheet = document.createElement("style");
        sheet.id = "cms-styles";
        document.head.append(sheet);
      }
      sheet.textContent = styleSheet({ rules }, on && phone);
    };
    const pick = (el: Element) => {
      const words = wordsOf(el).trim();
      const at = pathTo(el);
      if (!at || (!phone && (!words || words.length > 600))) return mark(null);
      mark(el);
      window.parent.postMessage(
        {
          type: "cms-text",
          at,
          words,
          kind: kindOf(el),
          top: Math.round(parseFloat(getComputedStyle(el).marginTop) || 0),
          // whether there is a box around it to pick instead
          up: !!el.parentElement && !!pathTo(el.parentElement),
        },
        location.origin,
      );
    };
    const listen = (e: MessageEvent) => {
      if (e.origin !== location.origin) return;
      if (e.data?.type === "cms-text-mode") {
        const other = phone !== !!e.data.phone;
        on = !!e.data.on;
        phone = !!e.data.phone;
        const root = document.documentElement;
        root.toggleAttribute("data-text-edit", on);
        root.toggleAttribute("data-phone-edit", on && phone);
        if (!on || other) mark(null);
        paint();
      }
      if (e.data?.type === "cms-text-up" && chosen?.parentElement)
        pick(chosen.parentElement);
      if (e.data?.type === "cms-styles") {
        rules = e.data.rules;
        paint();
      }
    };
    const click = (e: MouseEvent) => {
      if (!on) return;
      e.preventDefault();
      e.stopPropagation();
      let el = e.target as Element;
      if (phone) el = el.closest("svg") ?? el;
      // a word in a heading or a line of a paragraph: take the whole of it
      while (
        el.parentElement &&
        getComputedStyle(el).display === "inline" &&
        !(phone && el.matches("a, button, img, svg"))
      )
        el = el.parentElement;
      // one line of a heading, or one stroke of a menu button
      while (
        phone &&
        el.matches("span, em, b, strong, i") &&
        el.parentElement?.matches("a, button, h1, h2, h3, h4, h5, h6, p")
      )
        el = el.parentElement;
      pick(el);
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
