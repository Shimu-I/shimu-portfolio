"use client";
import { useEffect } from "react";
import type { View } from "@/lib/design";
import { styleSheet, type Styles } from "@/lib/styles";
import { makeGrips } from "./grips";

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
// design tools pick anything.
export default function TextTool() {
  useEffect(() => {
    if (window.parent === window) return;
    let on = false;
    // which kind of screen is being designed, if not only words are picked
    let view = "";
    let styles: Styles | null = null;
    let chosen: Element | null = null;
    const send = (message: object) =>
      window.parent.postMessage(message, location.origin);
    const grips = makeGrips((part) => send({ type: "cms-look", part }));
    const mark = (el: Element | null) => {
      chosen?.classList.remove("cms-picked");
      chosen = el;
      el?.classList.add("cms-picked");
      if (el && view) {
        const at = pathTo(el);
        grips.show(
          el,
          () => styles?.rules.find((r) => r.at === at)?.[view as View] ?? {},
        );
      } else grips.hide();
    };
    const paint = () => {
      if (!styles) return;
      let sheet = document.getElementById("cms-styles");
      if (!sheet) {
        sheet = document.createElement("style");
        sheet.id = "cms-styles";
        document.head.append(sheet);
      }
      sheet.textContent = styleSheet(styles, on && !!view);
    };
    const pick = (el: Element) => {
      const words = wordsOf(el).trim();
      const at = pathTo(el);
      if (!at || (!view && (!words || words.length > 600))) return mark(null);
      mark(el);
      const css = getComputedStyle(el);
      const px = (v: string) => Math.round(parseFloat(v) || 0);
      const room = el.parentElement?.getBoundingClientRect().width || 1;
      send({
        type: "cms-text",
        at,
        words,
        kind: kindOf(el),
        // how it is now, where the sliders start
        now: {
          size: 100,
          width: Math.round((el.getBoundingClientRect().width / room) * 100),
          top: px(css.marginTop),
          below: px(css.marginBottom),
          pad: px(css.paddingTop),
          round: px(css.borderTopLeftRadius),
          solid: 100,
        },
        // whether there is a box around it to pick instead
        up: !!el.parentElement && !!pathTo(el.parentElement),
      });
    };
    const listen = (e: MessageEvent) => {
      if (e.origin !== location.origin) return;
      if (e.data?.type === "cms-text-mode") {
        const other = view !== e.data.view;
        on = !!e.data.on;
        view = e.data.view;
        const root = document.documentElement;
        root.toggleAttribute("data-text-edit", on);
        root.toggleAttribute("data-phone-edit", on && !!view);
        if (!on || other) mark(null);
        paint();
      }
      if (e.data?.type === "cms-text-up" && chosen?.parentElement)
        pick(chosen.parentElement);
      if (e.data?.type === "cms-styles") {
        styles = e.data.styles;
        paint();
      }
    };
    const click = (e: MouseEvent) => {
      if (!on) return;
      e.preventDefault();
      e.stopPropagation();
      let el = e.target as Element;
      if (grips.frame.contains(el)) return;
      if (view) el = el.closest("svg") ?? el;
      // a word in a heading or a line of a paragraph: take the whole of it
      while (
        el.parentElement &&
        getComputedStyle(el).display === "inline" &&
        !(view && el.matches("a, button, img, svg"))
      )
        el = el.parentElement;
      // one line of a heading, or one stroke of a menu button
      while (
        view &&
        el.matches("span, em, b, strong, i") &&
        el.parentElement?.matches("a, button, h1, h2, h3, h4, h5, h6, p")
      )
        el = el.parentElement;
      pick(el);
    };
    window.addEventListener("message", listen);
    window.addEventListener("click", click, true);
    send({ type: "cms-text-ready" });
    return () => {
      grips.hide();
      window.removeEventListener("message", listen);
      window.removeEventListener("click", click, true);
    };
  }, []);
  return null;
}
