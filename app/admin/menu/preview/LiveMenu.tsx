"use client";
import Header from "@/components/Header";
import { cleanMenu, type Menu } from "@/lib/site";
import { usePreviewDrag } from "../../usePreviewDrag";
import { useValues } from "../../useValues";

// The menu bar, redrawn with what is typed in the editor next to it.
export default function LiveMenu({ menu: saved }: { menu: Menu }) {
  const menu = useValues(saved, cleanMenu);
  usePreviewDrag("links");
  return (
    // the links are here to be looked at and dragged, not followed
    <div onClickCapture={(e) => e.preventDefault()}>
      <Header menu={menu} />
    </div>
  );
}
