"use client";
import { useEffect, useState } from "react";
import FooterSnow from "@/components/FooterSnow";
import FooterView from "@/components/FooterView";
import { cleanFooter, type Footer } from "@/lib/footer";
import { usePreviewDrag } from "../../usePreviewDrag";

// The footer, redrawn with what is typed in the editor next to it.
export default function LiveFooter({
  footer: saved,
  pages,
}: {
  footer: Footer;
  pages: string[];
}) {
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

  // one footer stands for all pages, so it has snow if any of them has
  const snow = pages.some((p) => !footer.noSnow.includes(p));
  return (
    <FooterView footer={footer} still>
      {snow && <FooterSnow noSnow={[]} />}
    </FooterView>
  );
}
