"use client";
import { useEffect, useState } from "react";
import type { Certificate } from "@/components/CertificateGallery";
import { usePreviewDrag } from "../../usePreviewDrag";
import CertificatesView from "@/components/views/CertificatesView";
import ProjectsView from "@/components/views/ProjectsView";
import type { CollectionKey, Row, Values } from "@/lib/collections";
import type { Head } from "@/lib/site";
import { headings, type Buttons, type ProjectRow } from "@/lib/projects";

// The public page, redrawn with whatever is typed in the editor next to it.
export default function LivePage({
  collection,
  rows,
  editing,
  buttons,
  head,
}: {
  head: Head;
  buttons: Buttons;
  collection: CollectionKey;
  rows: Row[];
  editing: string | null;
}) {
  const [typed, setTyped] = useState<Values | null>(null);
  usePreviewDrag("cards");

  useEffect(() => {
    const listen = (e: MessageEvent) => {
      if (e.origin !== location.origin || e.data?.type !== "cms-values") return;
      // a list has nothing being typed
      if (Object.keys(e.data.values).length) setTyped(e.data.values);
    };
    window.addEventListener("message", listen);
    window.parent.postMessage({ type: "cms-ready" }, location.origin);
    return () => window.removeEventListener("message", listen);
  }, []);

  // Keep the entry being edited on screen.
  const title = typed?.title;
  useEffect(() => {
    if (title === undefined) return;
    const headings = document.querySelectorAll(
      ".pj-card h2, .ce-card h3, .ce-card h4",
    );
    Array.from(headings)
      .find((h) => h.textContent?.startsWith(title || "Untitled"))
      ?.scrollIntoView({ block: "center" });
  }, [title]);

  // the Read More section of the field being typed in, if it is one
  const field = typed?._focus?.replace("_title", "");
  const section = headings.findIndex(([column]) => column === field);

  let shown = rows;
  if (typed) {
    const values = { ...typed, title: typed.title || "Untitled" };
    shown = rows.some((r) => r.id === editing)
      ? rows.map((r) => (r.id === editing ? { ...r, ...values } : r))
      : [{ id: "new", published: true, ...values }, ...rows];
  }

  return collection === "projects" ? (
    <ProjectsView
      head={head}
      rows={shown as unknown as ProjectRow[]}
      buttons={buttons}
      focus={rows.some((r) => r.id === editing) ? editing : "new"}
      reading={
        section < 0
          ? null
          : {
              id: rows.some((r) => r.id === editing) ? editing! : "new",
              section,
            }
      }
    />
  ) : (
    <CertificatesView head={head} items={shown as unknown as Certificate[]} />
  );
}
