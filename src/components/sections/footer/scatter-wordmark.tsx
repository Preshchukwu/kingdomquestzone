"use client";

import { useEffect, useRef, useState } from "react";

import { MQ } from "@/motion/motion-env";
import { detectLiteMode } from "@/motion/use-lite-mode";

type P = { ox: number; oy: number; x: number; y: number; vx: number; vy: number; c: string };

const TEXT = "KINGDOM QUEST";
const COLORS = [
  "#00a3ff",
  "#00a3ff",
  "#00a3ff",
  "#00a3ff",
  "#00a3ff",
  "#1a92ad",
  "#93d3dd",
  "#f0643f",
  "#00a3ff",
  "#00a3ff",
  "#f5c518",
] as const;
const RADIUS = 90;

/**
 * Giant footer wordmark made of tiny KQ-blue cards that scatter from the pointer and re-form
 * (design-system §9.10, Playgrid reference). Canvas only on fine pointers, not lite, not reduced;
 * otherwise (and before JS) the plain Anton wordmark shows. The loop sleeps when settled or off-screen.
 */
export function ScatterWordmark() {
  const wrap = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLParagraphElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const box = wrap.current;
    const canvas = canvasRef.current;
    const textEl = textRef.current;
    if (!box || !canvas || !textEl) return;
    const allowed =
      window.matchMedia(MQ.finePointer).matches && !window.matchMedia(MQ.reduce).matches && !detectLiteMode();
    if (!allowed) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let particles: P[] = [];
    let raf = 0;
    let visible = false;
    let cell = 7;
    const mouse = { x: -9999, y: -9999 };
    let cancelled = false;

    const sample = () => {
      const w = box.clientWidth;
      const h = box.clientHeight;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      cell = w < 900 ? 5 : 7;
      const off = document.createElement("canvas");
      off.width = w;
      off.height = h;
      const o = off.getContext("2d");
      if (!o) return;
      const style = getComputedStyle(textEl);
      o.font = `${style.fontSize} ${style.fontFamily}`;
      o.textAlign = "center";
      o.textBaseline = "middle";
      o.fillStyle = "#000";
      o.fillText(TEXT, w / 2, h / 2 + parseFloat(style.fontSize) * 0.04);
      const data = o.getImageData(0, 0, w, h).data;
      const next: P[] = [];
      let n = 0;
      for (let y = 0; y < h; y += cell) {
        for (let x = 0; x < w; x += cell) {
          if ((data[(y * w + x) * 4 + 3] ?? 0) > 128) {
            next.push({ ox: x, oy: y, x, y, vx: 0, vy: 0, c: COLORS[n++ % COLORS.length]! });
          }
        }
      }
      particles = next;
      draw();
    };

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const cw = cell - 1.5;
      const ch = cw * 1.3;
      for (const p of particles) {
        ctx.fillStyle = p.c;
        ctx.fillRect(p.x - cw / 2, p.y - ch / 2, cw, ch);
      }
    };

    const step = () => {
      let moving = false;
      for (const p of particles) {
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < RADIUS * RADIUS) {
          const d = Math.sqrt(d2) || 1;
          const f = (1 - d / RADIUS) * 6;
          p.vx += (dx / d) * f;
          p.vy += (dy / d) * f;
        }
        p.vx = (p.vx + (p.ox - p.x) * 0.06) * 0.82;
        p.vy = (p.vy + (p.oy - p.y) * 0.06) * 0.82;
        p.x += p.vx;
        p.y += p.vy;
        if (!moving && (Math.abs(p.vx) > 0.05 || Math.abs(p.vy) > 0.05 || Math.abs(p.x - p.ox) > 0.3)) moving = true;
      }
      draw();
      raf = moving && visible ? requestAnimationFrame(step) : 0;
    };
    const wake = () => {
      if (!raf && visible) raf = requestAnimationFrame(step);
    };

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
      wake();
    };
    const onLeave = () => {
      mouse.x = mouse.y = -9999;
      wake();
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      if (visible) wake();
    });
    const ro = new ResizeObserver(() => sample());

    void document.fonts.ready.then(() => {
      if (cancelled) return;
      sample();
      setActive(true);
      io.observe(box);
      ro.observe(box);
      box.addEventListener("pointermove", onMove, { passive: true });
      box.addEventListener("pointerleave", onLeave);
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      box.removeEventListener("pointermove", onMove);
      box.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div ref={wrap} className="relative select-none" aria-hidden>
      <p
        ref={textRef}
        className="text-center font-poster text-[clamp(3.5rem,15.5vw,17rem)] leading-[1.1] whitespace-nowrap text-kq-blue"
        style={{ visibility: active ? "hidden" : "visible" }}
      >
        {TEXT}
      </p>
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0" />
    </div>
  );
}
