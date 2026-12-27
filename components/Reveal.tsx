"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { restOffScreen } from "@/lib/off-screen";

// Slides its content in when it is scrolled into view.
export default function Reveal({
  id,
  tag,
  title,
  sub,
  children,
  drag,
}: {
  id: string;
  tag: string;
  title: ReactNode;
  sub: string;
  children: ReactNode;
  drag?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => restOffScreen(ref.current!), []);
  useEffect(() => {
    const el = ref.current!;
    if (el.getBoundingClientRect().top < innerHeight) return;
    el.classList.add("hm-wait");
    // a little early, so that fast scrolling does not meet an empty screen
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.classList.remove("hm-wait");
        seen.disconnect();
      },
      { rootMargin: "0px 0px 15%" },
    );
    seen.observe(el);
    return () => seen.disconnect();
  }, []);
  return (
    <section ref={ref} id={id} className="hm-section">
      <div className="hm-head" data-drag={drag}>
        <p className="hm-tag">{tag}</p>
        <h2>{title}</h2>
        <p>{sub}</p>
      </div>
      {children}
    </section>
  );
}
