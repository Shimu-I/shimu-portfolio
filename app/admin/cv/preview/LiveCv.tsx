"use client";
import { useEffect, useState } from "react";
import CvPage from "@/components/CvPage";
import type { Head } from "@/lib/site";
import { CV_DEMO } from "@/lib/cv";

// The CV page, showing the PDF chosen in the editor next to it.
export default function LiveCv({
  file: saved,
  head,
}: {
  file: string;
  head: Head;
}) {
  const [file, setFile] = useState(saved);

  useEffect(() => {
    const listen = (e: MessageEvent) => {
      if (e.origin === location.origin && e.data?.type === "cms-values")
        setFile(String(e.data.values.file ?? ""));
    };
    window.addEventListener("message", listen);
    window.parent.postMessage({ type: "cms-ready" }, location.origin);
    return () => window.removeEventListener("message", listen);
  }, []);

  const src = file || CV_DEMO;
  return <CvPage key={src} src={src} head={head} />;
}
