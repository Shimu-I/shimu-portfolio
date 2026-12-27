"use client";
/* eslint-disable @next/next/no-img-element -- pictures come from any address */
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { pdfPages } from "@/lib/pdf-pages";

const EASE = "cubic-bezier(0.22, 0.8, 0.24, 1)";
const isPdf = (url?: string | null) => /\.pdf($|[?#])/i.test(url ?? "");

// A certificate in full: its PDF when it has one, or else its picture. It
// grows out of the small one that was clicked, and shrinks back into it. The
// menu bar stays above it, in use, so this is not a modal <dialog>.
export default function CertificateFull({
  title,
  image,
  url,
  from,
  paper,
  onClose,
}: {
  title: string;
  image?: string | null;
  url: string | null;
  // the small picture that was clicked
  from: HTMLElement;
  // stands in for a certificate without a picture
  paper: ReactNode;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDivElement>(null);
  const cross = useRef<HTMLButtonElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const leaving = useRef(false);
  const pdf = isPdf(url) ? url : null;
  const [pages, setPages] = useState<string[]>([]);
  const [failed, setFailed] = useState(false);
  const [broken, setBroken] = useState(false);
  // width over height; the small picture already knows it
  const [ratio, setRatio] = useState(() => {
    const small = from.querySelector("img");
    return small?.naturalWidth ? small.naturalWidth / small.naturalHeight : 1.5;
  });
  const pictures = pages.length ? pages : image && !broken ? [image] : [];

  // Moves between the small picture and the full one. The small one is
  // cropped, so the same part of the full one is cut out at that end.
  function move(back: boolean) {
    const el = sheet.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return null;
    const a = from.getBoundingClientRect();
    const b = el.getBoundingClientRect();
    if (!a.width || !b.width) return null;
    const s = Math.max(a.width / b.width, a.height / b.height);
    const small = {
      transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${s})`,
      clipPath: `inset(0 ${b.width - a.width / s}px ${b.height - a.height / s}px 0 round ${4 / s}px)`,
    };
    const full = { transform: "none", clipPath: "inset(0 0 0 0 round 8px)" };
    return el.animate(back ? [full, small] : [small, full], {
      duration: back ? 300 : 420,
      easing: EASE,
      fill: back ? "forwards" : "none",
    });
  }

  async function close() {
    if (leaving.current) return;
    leaving.current = true;
    dialog.current!.classList.add("ce-leaving");
    sheet.current!.getAnimations().forEach((a) => a.cancel());
    await move(true)?.finished.catch(() => {});
    onClose();
  }

  useLayoutEffect(() => {
    const root = document.documentElement;
    const main = document.querySelector("main");
    const opener = document.activeElement as HTMLElement | null;
    // the page behind stays where it is, and keeps its width
    const bar = innerWidth - root.clientWidth;
    root.style.overflow = "hidden";
    if (bar) root.style.paddingRight = `${bar}px`;
    if (main) main.inert = true;
    cross.current!.focus({ preventScroll: true });
    move(false);
    return () => {
      root.style.overflow = "";
      root.style.paddingRight = "";
      if (main) main.inert = false;
      opener?.focus({ preventScroll: true });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, on opening
  }, []);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    // choosing a page in the menu, even this one, leaves the certificate
    const menu = (e: MouseEvent) => {
      if ((e.target as Element).closest("nav a, .mobile-nav a")) onClose();
    };
    document.addEventListener("keydown", key);
    document.addEventListener("click", menu);
    return () => {
      document.removeEventListener("keydown", key);
      document.removeEventListener("click", menu);
    };
  });

  useEffect(() => {
    if (!pdf) return;
    let left = false;
    pdfPages(pdf).then(
      (p) => !left && setPages(p),
      () => !left && setFailed(true),
    );
    return () => {
      left = true;
    };
  }, [pdf]);

  return createPortal(
    <div
      ref={dialog}
      className="ce-full"
      role="dialog"
      aria-label={title}
      // anywhere but on the certificate itself
      onClick={(e) => {
        if (!sheet.current!.contains(e.target as Node)) close();
      }}
    >
      <button ref={cross} type="button" className="ce-close" aria-label="Close">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 5l14 14M19 5L5 19" />
        </svg>
      </button>
      <div
        ref={sheet}
        className={pdf ? "ce-sheet ce-pages" : "ce-sheet"}
        style={
          {
            "--ratio": ratio,
            // a tall PDF keeps a width that can be read, and scrolls
            "--least": pdf && ratio < 1 ? "760px" : "0px",
          } as CSSProperties
        }
      >
        {pictures.map((src, i) => (
          <img
            key={src}
            src={src}
            alt={
              pages.length > 1
                ? `${title} certificate, page ${i + 1} of ${pages.length}`
                : `${title} certificate`
            }
            onLoad={(e) => {
              const { naturalWidth: w, naturalHeight: h } = e.currentTarget;
              if (i === 0 && w && h) setRatio(w / h);
            }}
            onError={() => setBroken(true)}
          />
        ))}
        {!pictures.length && paper}
      </div>
      {pdf && !pages.length && (
        <p className="ce-wait" role="status">
          {failed ? (
            <>
              The PDF could not be shown here.{" "}
              <a href={pdf} target="_blank" rel="noopener">
                Open it in a new tab
              </a>
            </>
          ) : (
            "Loading the PDF…"
          )}
        </p>
      )}
    </div>,
    document.body,
  );
}
