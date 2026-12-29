"use client";

import { useEffect, useRef } from "react";

type Props = {
  mode: "ambient" | "live";
  getLevels?: () => { local: Uint8Array | null; remote: Uint8Array | null } | number[] | null;
  active?: boolean;
  height?: number;
};

export default function Waveform({ mode, getLevels, active = true, height = 160 }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const tRef = useRef(0);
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

      tRef.current += 0.045;

      const bars = barsRef.current;
      const n = bars.length;
      const gap = Math.min(3, w * 0.008);
      const barW = (w - gap * (n - 1)) / n;
      const levels = getLevels?.();
      const numericLevels = Array.isArray(levels)
        ? levels
        : levels
          ? [...(levels.local ?? []), ...(levels.remote ?? [])].map((value) => value / 255)
          : [];

      for (let i = 0; i < n; i++) {
        const progress = i / (n - 1);
        const centerDistance = Math.abs(progress * 2 - 1);
        const signal = numericLevels.length
          ? numericLevels[Math.min(numericLevels.length - 1, Math.floor(progress * numericLevels.length))]
          : 0;
        const idleMotion = 0.5 + 0.5 * Math.sin(tRef.current * 1.6 - progress * Math.PI * 5);
        const target = 0.035 + Math.min(1, signal * 2.4) * (0.12 + (1 - centerDistance) * 0.38) + idleMotion * 0.035;
        bars[i] += (target - bars[i]) * (target > bars[i] ? 0.42 : 0.16);

        const barH = Math.max(2, bars[i] * h * 1.4);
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