"use client";
import { useEffect, useRef, type ReactNode } from "react";

// Slides its content in when it is scrolled into view.
export default function Reveal({
  id,
  title,
  children,
}: {
  id: string;
  title: ReactNode;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current!;
    if (el.getBoundingClientRect().top < innerHeight) return;
    el.classList.add("hm-wait");
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      el.classList.remove("hm-wait");
      seen.disconnect();
    });
    seen.observe(el);
    return () => seen.disconnect();
  }, []);
  return (
    <section ref={ref} id={id} className="hm-section">
      <h2>{title}</h2>
      {children}
    </section>
  );
}
