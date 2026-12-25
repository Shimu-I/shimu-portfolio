"use client";
import { useEffect, useRef } from "react";

// A slowly drifting constellation behind the whole Home page.
export default function Stars() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mouse = { x: -999, y: -999 };
    let w = 0;
    let h = 0;
    let frame = 0;
    let stars: { x: number; y: number; vx: number; vy: number; r: number }[] =
      [];

    const size = () => {
      w = canvas.width = canvas.clientWidth;
      h = canvas.height = canvas.clientHeight;
      const count = Math.min(150, Math.round((w * h) / 11000));
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.22,
        r: Math.random() < 0.08 ? 2.6 : 0.6 + Math.random() * 1.2,
      }));
    };
    const line = (
      ax: number,
      ay: number,
      bx: number,
      by: number,
      a: number,
    ) => {
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.stroke();
    };
    const draw = () => {
      const light = document.documentElement.dataset.theme === "light";
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = light ? "#0f52ba" : "#9cc2ff";
      ctx.strokeStyle = light ? "#2f6bff" : "#6c9cff";
      stars.forEach((s, i) => {
        if (!still) {
          s.x = (s.x + s.vx + w) % w;
          s.y = (s.y + s.vy + h) % h;
        }
        for (let j = i + 1; j < stars.length; j++) {
          const d = Math.hypot(s.x - stars[j].x, s.y - stars[j].y);
          if (d < 130)
            line(s.x, s.y, stars[j].x, stars[j].y, (1 - d / 130) * 0.3);
        }
        const near = Math.hypot(s.x - mouse.x, s.y - mouse.y);
        if (near < 170)
          line(s.x, s.y, mouse.x, mouse.y, (1 - near / 170) * 0.6);
        ctx.globalAlpha = 0.8;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      });
      if (!still) frame = requestAnimationFrame(draw);
    };
    const move = (e: PointerEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    const resize = () => {
      cancelAnimationFrame(frame);
      size();
      draw();
    };
    const theme = new MutationObserver(resize);
    theme.observe(document.documentElement, {
      attributeFilter: ["data-theme"],
    });
    resize();
    addEventListener("resize", resize);
    addEventListener("pointermove", move);
    return () => {
      cancelAnimationFrame(frame);
      theme.disconnect();
      removeEventListener("resize", resize);
      removeEventListener("pointermove", move);
    };
  }, []);
  return <canvas ref={ref} className="hm-stars" aria-hidden="true" />;
}
