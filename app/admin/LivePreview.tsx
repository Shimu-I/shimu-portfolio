"use client";
import { useEffect, useRef, useState } from "react";
import TextPanel from "./TextPanel";

const sizes = { Desktop: 1280, Tablet: 820, Phone: 390 };

// The preview page in a frame of the chosen width, scaled to fit.
export default function LivePreview({
  src,
  values,
  onMove,
  onShape,
}: {
  src: string;
  values: () => object;
  // something was dragged onto something else inside the preview
  onMove?: (list: string, from: string, to: string) => void;
  // something was resized or reshaped inside the preview
  onShape?: (list: string, key: string, shape: string) => void;
}) {
  const [size, setSize] = useState<keyof typeof sizes>("Desktop");
  const [box, setBox] = useState({ width: 0, height: 0 });
  const stage = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const watch = new ResizeObserver(([entry]) => setBox(entry.contentRect));
    watch.observe(stage.current!);
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    const send = () =>
      frame.current?.contentWindow?.postMessage(
        { type: "cms-values", values: values() },
        location.origin,
      );
    const ready = (e: MessageEvent) => {
      if (e.origin === location.origin && e.data?.type === "cms-ready") send();
    };
    const form = document.getElementById("cms-edit");
    const later = () => setTimeout(send);
    send();
    window.addEventListener("message", ready);
    form?.addEventListener("input", send);
    form?.addEventListener("change", send);
    form?.addEventListener("reset", later);
    return () => {
      window.removeEventListener("message", ready);
      form?.removeEventListener("input", send);
      form?.removeEventListener("change", send);
      form?.removeEventListener("reset", later);
    };
  });

  useEffect(() => {
    const moved = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow) return;
      if (e.origin === location.origin && e.data?.type === "cms-move")
        onMove?.(e.data.list, e.data.from, e.data.to);
      if (e.origin === location.origin && e.data?.type === "cms-shape")
        onShape?.(e.data.list, e.data.key, e.data.shape);
    };
    window.addEventListener("message", moved);
    return () => window.removeEventListener("message", moved);
  });

  const width = sizes[size];
  const scale = Math.min(1, box.width / width) || 1;
  return (
    <div className="cms-live">
      <div className="cms-stage" ref={stage}>
        <iframe
          ref={frame}
          src={src}
          title="Live preview of your site"
          style={{
            width,
            height: box.height / scale,
            transform: `scale(${scale})`,
            left: Math.max(0, (box.width - width * scale) / 2),
          }}
        />
      </div>
      <TextPanel frame={frame} />
      <div className="cms-actions">
        {onShape && (
          <small>Click a button or card above to resize or reshape it.</small>
        )}
        <span>Preview size</span>
        {(Object.keys(sizes) as (keyof typeof sizes)[]).map((name) => (
          <button
            key={name}
            type="button"
            className="cms-button cms-quiet"
            aria-pressed={name === size}
            onClick={() => setSize(name)}
          >
            {name}
          </button>
        ))}
        <a
          href={src
            .replace(/([?&])(embed|drag)=1&?/g, "$1")
            .replace(/[?&]$/, "")}
          target="_blank"
          className="cms-button cms-quiet"
        >
          Open in new tab
        </a>
      </div>
    </div>
  );
}
