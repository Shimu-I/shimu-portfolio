"use client";
import { useEffect, useState } from "react";
import FooterView from "@/components/FooterView";
import { cleanFooter, type Footer } from "@/lib/footer";
import { usePreviewDrag } from "../../usePreviewDrag";

// The footer, redrawn with what is typed in the editor next to it.
export default function LiveFooter({ footer: saved }: { footer: Footer }) {
  const [footer, setFooter] = useState(saved);
  usePreviewDrag("columns", "socials");

  useEffect(() => {
    const listen = (e: MessageEvent) => {
      if (e.origin === location.origin && e.data?.type === "cms-values")
        setFooter(cleanFooter(e.data.values).value);
    };
    window.addEventListener("message", listen);
    window.parent.postMessage({ type: "cms-ready" }, location.origin);
    return () => window.removeEventListener("message", listen);
  }, []);

  return <FooterView footer={footer} />;
}
