"use client";
import { useEffect, useState } from "react";
import { initCvViewer } from "@/lib/cv-viewer";
import Page from "@/components/Page";
import { accent } from "@/components/accent";
import { defaultPages, head as defaultHead, type Head } from "@/lib/site";
import { CV_NAME, CV_PDF } from "@/lib/cv";
import { pdfPages } from "@/lib/pdf-pages";

export default function CvPage({
  src = CV_PDF,
  head = defaultHead(defaultPages, "cv"),
}: {
  src?: string;
  head?: Head;
}) {
  const [pages, setPages] = useState<string[]>([]);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let left = false;
    pdfPages(src).then(
      (p) => !left && setPages(p),
      () => !left && setFailed(true),
    );
    return () => {
      left = true;
    };
  }, [src]);
  // the viewer needs the pages to be there
  useEffect(() => {
    if (pages.length) return initCvViewer();
  }, [pages]);
  useEffect(() => {
    const open = () => window.open(src, "_blank");
    const save = () => {
      const a = document.createElement("a");
      a.href = src;
      a.download = CV_NAME;
      a.click();
    };
    const ac = new AbortController();
    ["cv-open"].forEach((id) =>
      document
        .getElementById(id)
        ?.addEventListener("click", open, { signal: ac.signal }),
    );
    ["cv-dl", "cv-dl2"].forEach((id) =>
      document
        .getElementById(id)
        ?.addEventListener("click", save, { signal: ac.signal }),
    );
    // the second "open" button sits inside the viewer
    document
      .getElementById("cv-open2")
      ?.addEventListener("click", open, { signal: ac.signal });
    return () => ac.abort();
  }, [src]);
  return (
    <Page
      id="cv"
      tag={head.label}
      title={accent(head.heading)}
      intro={head.intro}
      actions={
        <>
          <button
            type="button"
            id="cv-dl"
            data-track="cv"
            className="btn btn-primary"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>{" "}
            Download PDF
          </button>
          <button
            type="button"
            id="cv-open"
            data-track="cv"
            className="btn btn-outline"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
              <polyline points="15 3 21 3 21 9" />
              <line x1="10" y1="14" x2="21" y2="3" />
            </svg>{" "}
            Open in New Tab
          </button>
        </>
      }
    >
      <div className="ct-body">
        <div className="cv-viewer" id="cv-viewer">
          <div className="cv-bar">
            <div className="l">
              <button
                type="button"
                id="cv-menu"
                aria-label="Toggle sidebar"
                title="Toggle sidebar"
              >
                <svg
                  viewBox="0 0 24 24"
                  width="20"
                  height="20"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z" />
                </svg>
              </button>
              <span className="nm" title={CV_NAME}>
                {CV_NAME}
              </span>
            </div>
            <div className="c">
              <span className="pg">
                <input
                  id="cv-pn"
                  type="text"
                  inputMode="numeric"
                  defaultValue="1"
                  aria-label="Page number"
                />
                <span id="cv-pt">/ {pages.length || 1}</span>
              </span>
              <i className="sep"></i>
              <button
                type="button"
                id="cv-zo"
                aria-label="Zoom out"
                title="Zoom out"
              >
                <svg
                  viewBox="0 0 24 24"
                  width="20"
                  height="20"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M19 13H5v-2h14z" />
                </svg>
              </button>
              <input
                id="cv-zv"
                type="text"
                inputMode="numeric"
                defaultValue="100%"
                aria-label="Zoom"
              />
              <button
                type="button"
                id="cv-zi"
                aria-label="Zoom in"
                title="Zoom in"
              >
                <svg
                  viewBox="0 0 24 24"
                  width="20"
                  height="20"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6z" />
                </svg>
              </button>
              <i className="sep"></i>
              <button
                type="button"
                id="cv-fit"
                aria-label="Fit to page"
                title="Fit to page"
              >
                <svg
                  viewBox="0 0 24 24"
                  width="20"
                  height="20"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M5 5h14v14H5V5zm2 2v10h10V7H7z" />
                </svg>
              </button>
              <button
                type="button"
                id="cv-rot"
                aria-label="Rotate"
                title="Rotate clockwise"
              >
                <svg
                  viewBox="0 0 24 24"
                  width="20"
                  height="20"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M15.55 5.55L11 1v3.07C7.06 4.56 4 7.92 4 12s3.05 7.44 7 7.93v-2.02c-2.84-.48-5-2.94-5-5.91s2.16-5.43 5-5.91V10l4.55-4.45zM19.93 11c-.17-1.39-.72-2.73-1.62-3.89l-1.42 1.42c.54.75.88 1.6 1.02 2.47h2.02zM13 17.9v2.02c1.39-.17 2.74-.71 3.9-1.61l-1.44-1.44c-.75.54-1.59.89-2.46 1.03zm3.89-2.42l1.42 1.41c.9-1.16 1.45-2.5 1.62-3.89h-2.02c-.14.87-.48 1.72-1.02 2.48z" />
                </svg>
              </button>
            </div>
            <div className="r">
              <button
                type="button"
                id="cv-dl2"
                data-track="cv"
                aria-label="Download"
                title="Download"
              >
                <svg
                  viewBox="0 0 24 24"
                  width="20"
                  height="20"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z" />
                </svg>
              </button>
              <button
                type="button"
                id="cv-open2"
                data-track="cv"
                aria-label="Open in new tab"
                title="Open in new tab"
              >
                <svg
                  viewBox="0 0 24 24"
                  width="20"
                  height="20"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M19 19H5V5h7V3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14c1.1 0 2-.9 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z" />
                </svg>
              </button>
            </div>
          </div>
          <div className="cv-main">
            <aside
              className="cv-side"
              id="cv-side"
              aria-label="Page thumbnails"
            ></aside>
            <div className="cv-scroll" id="cv-scroll">
              <div className="cv-inner" id="cv-inner">
                {!pages.length && (
                  <p className="cv-wait">
                    {failed
                      ? "The CV could not be shown here. Use Download PDF."
                      : "Loading the CV…"}
                  </p>
                )}
                {pages.map((page, i) => (
                  <div className="pgw" key={i}>
                    <img
                      className="cv-pg"
                      alt={`Jasmin Sultana Shimu CV, page ${i + 1} of ${pages.length}`}
                      src={page}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Page>
  );
}
