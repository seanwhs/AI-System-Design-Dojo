"use client";
import { useEffect, useRef } from "react";

/** Hero particle network — iris/jade points joined by faint lines.
 *  Pauses off-screen and under prefers-reduced-motion. */
export default function HeroCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, raf = 0, running = false;
    type P = { x: number; y: number; vx: number; vy: number; r: number; jade: boolean };
    let pts: P[] = [];

    const size = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = w * dpr; cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.max(30, Math.min(90, Math.round(w * h / 16000)));
      pts = Array.from({ length: n }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.22, vy: (Math.random() - 0.5) * 0.22,
        r: Math.random() * 1.8 + 0.7, jade: Math.random() < 0.28,
      }));
    };
    const css = (v: string) => getComputedStyle(document.documentElement).getPropertyValue(v).trim() || "#6d5bd0";
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const iris = css("--iris"), jade = css("--jade"), line = css("--line2");
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i]!;
        for (let j = i + 1; j < pts.length; j++) {
          const b = pts[j]!;
          const dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
          if (d2 < 14400) {
            ctx.globalAlpha = 0.34 * (1 - Math.sqrt(d2) / 120);
            ctx.strokeStyle = line; ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 0.9;
      for (const p of pts) {
        ctx.fillStyle = p.jade ? jade : iris;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    const tick = () => {
      if (!running) return;
      for (const p of pts) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
      }
      draw();
      raf = requestAnimationFrame(tick);
    };

    size(); draw();
    const onResize = () => { size(); draw(); };
    window.addEventListener("resize", onResize);
    let io: IntersectionObserver | null = null;
    if (!reduced && "IntersectionObserver" in window) {
      io = new IntersectionObserver((es) => es.forEach((e) => {
        if (e.isIntersecting && !running) { running = true; raf = requestAnimationFrame(tick); }
        else if (!e.isIntersecting && running) { running = false; cancelAnimationFrame(raf); }
      }), { threshold: 0.02 });
      io.observe(cv);
    }
    return () => {
      running = false; cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      io?.disconnect();
    };
  }, []);

  return <canvas ref={ref} className="herocanvas" aria-hidden="true" />;
}
