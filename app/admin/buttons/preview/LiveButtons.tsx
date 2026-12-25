"use client";
import { useEffect, useState } from "react";
import { usePreviewDrag } from "../../usePreviewDrag";
import ProjectsView from "@/components/views/ProjectsView";
import { cleanButtons, type Buttons, type ProjectRow } from "@/lib/projects";

// The Projects page, redrawn with the buttons typed in the editor next to it.
export default function LiveButtons({
  rows,
  buttons: saved,
}: {
  rows: ProjectRow[];
  buttons: Buttons;
}) {
  const [buttons, setButtons] = useState(saved);
  usePreviewDrag("tabs", "filters");

  useEffect(() => {
    const listen = (e: MessageEvent) => {
      if (e.origin === location.origin && e.data?.type === "cms-values")
        setButtons(cleanButtons(e.data.values).value);
    };
    window.addEventListener("message", listen);
    window.parent.postMessage({ type: "cms-ready" }, location.origin);
    return () => window.removeEventListener("message", listen);
  }, []);

  return <ProjectsView rows={rows} buttons={buttons} />;
}
