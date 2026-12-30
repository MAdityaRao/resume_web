"use client";

import { useEffect, useRef } from "react";

type Props = {
  mode: "ambient" | "live";
  getLevels?: () => number[];
  active?: boolean;
  height?: number;
};

export default function Waveform({ mode, getLevels, active = true, height = 160 }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const barsRef = useRef<number[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const activeCanvas: HTMLCanvasElement = canvas;
    const maybeCtx = activeCanvas.getContext("2d");
    if (!maybeCtx) return;
    const ctx = maybeCtx;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const BAR_COUNT = 40;
    if (barsRef.current.length !== BAR_COUNT) barsRef.current = new Array(BAR_COUNT).fill(0.04);

    function resize() {
      const rect = activeCanvas.getBoundingClientRect();
      activeCanvas.width = Math.round(rect.width * dpr);
      activeCanvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener("resize", resize);
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(activeCanvas);

    function frame() {
      const w = activeCanvas.clientWidth;
      const h = activeCanvas.clientHeight;
      if (!w || !h) {
        rafRef.current = requestAnimationFrame(frame);
        return;
      }
      ctx.clearRect(0, 0, w, h);
      if (mode !== "live" || !active) {
        ctx.fillStyle = "rgba(104, 109, 125, 0.28)";
        ctx.fillRect(0, h / 2 - 1, w, 2);
        return;
      }

      const bars = barsRef.current;
      const n = bars.length;
      const gap = Math.min(3, w * 0.008);
      const barW = (w - gap * (n - 1)) / n;
      const levels = getLevels?.() ?? [];
      // Overall loudness moves every bar, including the outer ones that are
      // not hidden behind the call button. Silence stays flat.
      const gate = (v: number) => Math.max(0, v - 0.08) / 0.92;
      const loudness = levels.length ? gate(Math.max(...levels)) : 0;

      for (let i = 0; i < n; i++) {
        // mirrored: low frequencies in the middle, high at both edges
        const fromCenter = Math.abs((i / (n - 1)) * 2 - 1);
        const band = gate(levels[Math.round(fromCenter * (levels.length - 1))] ?? 0);
        const target = 0.03 + (0.35 * loudness + 0.65 * band) * 0.68;
        // rise quickly with the voice, fall more slowly
        bars[i] += (target - bars[i]) * (target > bars[i] ? 0.5 : 0.18);

        const barH = Math.max(2, Math.min(h, bars[i] * h * 1.4));
        const x = i * (barW + gap);
        const y = (h - barH) / 2;
        const color = "255, 128, 102";
        ctx.fillStyle = `rgba(${color}, 0.88)`;
        ctx.shadowColor = `rgba(${color}, 0.25)`;
        ctx.shadowBlur = 10;
        roundRect(ctx, x, y, barW, barH, Math.min(barW / 2, 4));
        ctx.fill();
      }

      rafRef.current = requestAnimationFrame(frame);
    }
    frame();

    return () => {
      window.removeEventListener("resize", resize);
      resizeObserver.disconnect();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [mode, getLevels, active]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: "100%", height: height, display: "block" }}
      aria-hidden="true"
    />
  );
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}